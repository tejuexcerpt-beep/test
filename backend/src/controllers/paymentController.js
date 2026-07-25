const Razorpay = require('razorpay');
const crypto = require('crypto');
const { Payment, Enrollment, Coupon, Notification } = require('../models');
const Course = require('../models/Course');
const User = require('../models/User');
const sendEmail = require('../utils/email');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_qUmhUFElBiSNIs',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'wsBV1ts8yJPld9JktATIdOiS',
});

const generateInvoiceNumber = () => `INV-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

exports.createOrder = async (req, res) => {
  try {
    const { courseId, couponCode } = req.body;
    const userId = req.user._id;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found.' });
    }

    // Check existing enrollment
    const existingEnrollment = await Enrollment.findOne({ userId, courseId });
    if (existingEnrollment && existingEnrollment.status === 'active') {
      return res.status(400).json({ success: false, message: 'Already enrolled.' });
    }

    // ============================================
    // FREE COURSE - Enroll directly
    // ============================================
    if (course.pricingType === 'free') {
      // Create enrollment
      const enrollment = await Enrollment.create({
        userId,
        courseId,
        status: 'active',
        paymentId: null,
        enrolledAt: new Date(),
      });

      // Update user: Mark hasPurchasedCourse = true
      await User.findByIdAndUpdate(userId, {
        hasPurchasedCourse: true,
      });

      // Update course enrollment count
      await Course.findByIdAndUpdate(courseId, {
        $inc: { enrollmentCount: 1 }
      });

      // Create notification
      await Notification.create({
        userId,
        title: 'Enrollment Confirmed',
        message: `You are now enrolled in ${course.title}`,
        type: 'success',
        link: `/courses/${courseId}`,
      });

      // Return success response
      return res.json({
        success: true,
        message: 'Enrolled in free course.',
        data: {
          enrollment,
          isFree: true,
        },
      });
    }

    // ============================================
    // PAID COURSE - Create Razorpay order
    // ============================================
    let amount = course.price;
    let discountAmount = 0;
    let couponId = null;

    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), status: 'active' });
      if (coupon) {
        if (coupon.endDate && coupon.endDate < new Date()) {
          return res.status(400).json({ success: false, message: 'Coupon expired.' });
        }
        if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
          return res.status(400).json({ success: false, message: 'Coupon usage limit reached.' });
        }
        if (coupon.discountType === 'percentage') {
          discountAmount = (amount * coupon.discountValue) / 100;
          if (coupon.maxDiscount) discountAmount = Math.min(discountAmount, coupon.maxDiscount);
        } else {
          discountAmount = coupon.discountValue;
        }
        amount = Math.max(0, amount - discountAmount);
        couponId = coupon._id;
      }
    }

    const gstAmount = (amount * (course.gstPercent || 18)) / 100;
    const totalAmount = Math.round((amount + gstAmount) * 100); // paise

    const receipt = `RCPT${Date.now()}`;

    const options = {
      amount: totalAmount,
      currency: course.currency || 'INR',
      receipt,
      notes: {
        courseId: courseId.toString(),
        userId: userId.toString(),
        courseName: course.title,
      },
    };

    const order = await razorpay.orders.create(options);

    const payment = await Payment.create({
      userId,
      courseId,
      amount: totalAmount / 100,
      currency: course.currency || 'INR',
      status: 'pending',
      razorpayOrderId: order.id,
      invoiceNumber: generateInvoiceNumber(),
      gstAmount,
      discountAmount,
      couponCode,
      couponId,
      description: `Enrollment: ${course.title}`,
    });

    res.json({
      success: true,
      data: {
        orderId: order.id,
        amount: totalAmount,
        currency: order.currency,
        paymentId: payment._id,
        keyId: process.env.RAZORPAY_KEY_ID,
        courseName: course.title,
        courseId,
      },
    });
  } catch (err) {
    console.error('Error in createOrder:', err);
    res.status(500).json({
      success: false,
      message: err.message,
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    });
  }
};

exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, paymentId } = req.body;

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'placeholder')
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      await Payment.findByIdAndUpdate(paymentId, { status: 'failed' });
      return res.status(400).json({ success: false, message: 'Payment verification failed.' });
    }

    const payment = await Payment.findByIdAndUpdate(paymentId, {
      status: 'completed',
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
      paidAt: new Date(),
    }, { new: true });

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found.' });
    }

    // Create or activate enrollment
    const enrollment = await Enrollment.findOneAndUpdate(
      { userId: payment.userId, courseId: payment.courseId },
      { status: 'active', enrolledAt: new Date(), paymentId: payment._id },
      { upsert: true, new: true }
    );

    // ============================================
    // UPDATE USER: Mark hasPurchasedCourse = true
    // ============================================
    await User.findByIdAndUpdate(payment.userId, {
      hasPurchasedCourse: true,
    });

    // Update course stats
    await Course.findByIdAndUpdate(payment.courseId, {
      $inc: { enrollmentCount: 1, revenue: payment.amount }
    });

    // Update coupon usage
    if (payment.couponId) {
      await Coupon.findByIdAndUpdate(payment.couponId, { $inc: { usageCount: 1 } });
    }

    // Create notification
    await Notification.create({
      userId: payment.userId,
      title: 'Payment Successful!',
      message: `Your payment was successful. You are now enrolled in the course.`,
      type: 'success',
      link: `/courses/${payment.courseId}`,
    });

    // Send email
    try {
      const user = await User.findById(payment.userId);
      const course = await Course.findById(payment.courseId);
      await sendEmail({
        to: user.email,
        subject: 'Enrollment Confirmed - SMaRT Simulator',
        html: `<h2>Welcome to ${course.title}!</h2>
               <p>Your payment of ₹${payment.amount} was successful.</p>
               <p>Invoice: ${payment.invoiceNumber}</p>`,
      });
    } catch (emailErr) {
      console.error('Email send error:', emailErr);
    }

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to(`user_${payment.userId}`).emit('payment_success', { enrollment, payment });
    }

    res.json({
      success: true,
      message: 'Payment verified. Enrollment active.',
      data: { enrollment, payment }
    });
  } catch (err) {
    console.error('Error in verifyPayment:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.webhook = async (req, res) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const body = JSON.stringify(req.body);
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET || 'webhook_secret')
      .update(body)
      .digest('hex');

    if (signature !== expectedSignature) {
      return res.status(400).json({ success: false, message: 'Invalid webhook signature.' });
    }

    const { event, payload } = req.body;
    if (event === 'payment.captured') {
      const { order_id, id: paymentId } = payload.payment.entity;
      await Payment.findOneAndUpdate({ razorpayOrderId: order_id }, { status: 'completed', razorpayPaymentId: paymentId, paidAt: new Date() });
    } else if (event === 'payment.failed') {
      const { order_id } = payload.payment.entity;
      await Payment.findOneAndUpdate({ razorpayOrderId: order_id }, { status: 'failed' });
    } else if (event === 'refund.created') {
      const { id: refundId, payment_id, amount } = payload.refund.entity;
      await Payment.findOneAndUpdate({ razorpayPaymentId: payment_id }, { status: 'refunded', refundId, refundAmount: amount / 100, refundedAt: new Date() });
    }

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getPayments = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, userId } = req.query;
    const query = {};
    if (status) query.status = status;
    if (userId) query.userId = userId;
    if (req.user.role === 'student') query.userId = req.user._id;

    const [payments, total] = await Promise.all([
      Payment.find(query).populate('userId', 'firstName lastName email').populate('courseId', 'title thumbnail').sort('-createdAt').skip((page - 1) * limit).limit(Number(limit)),
      Payment.countDocuments(query),
    ]);

    res.json({ success: true, data: payments, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.requestRefund = async (req, res) => {
  try {
    const { paymentId, reason } = req.body;
    const payment = await Payment.findOne({ _id: paymentId, userId: req.user._id, status: 'completed' });
    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found or not eligible for refund.' });

    payment.refundReason = reason;
    payment.status = 'disputed';
    await payment.save();

    await Notification.create({
      userId: req.user._id,
      title: 'Refund Request Submitted',
      message: 'Your refund request has been submitted and will be processed within 5-7 business days.',
      type: 'info',
    });

    res.json({ success: true, message: 'Refund request submitted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getSummary = async (req, res) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [totalRevenue, monthlyRevenue, totalTransactions, completedTransactions] = await Promise.all([
      Payment.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Payment.aggregate([
        { $match: { status: 'completed', paidAt: { $gte: startOfMonth } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Payment.countDocuments({}),
      Payment.countDocuments({ status: 'completed' }),
    ]);

    const completionRate = totalTransactions > 0
      ? Math.round((completedTransactions / totalTransactions) * 100)
      : 0;

    res.json({
      success: true,
      data: {
        totalRevenue:       totalRevenue[0]?.total       || 0,
        monthlyRevenue:     monthlyRevenue[0]?.total     || 0,
        totalTransactions,
        completionRate,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updatePayment = async (req, res) => {
  try {
    const { amount, status } = req.body;
    const update = {};
    if (status) update.status = status;
    if (amount !== undefined && !Number.isNaN(parseFloat(amount))) update.amount = parseFloat(amount);

    const payment = await Payment.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true })
      .populate('userId', 'firstName lastName email')
      .populate('courseId', 'title');

    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found.' });
    res.json({ success: true, message: 'Payment updated.', data: payment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deletePayment = async (req, res) => {
  try {
    const payment = await Payment.findByIdAndDelete(req.params.id);
    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found.' });
    res.json({ success: true, message: 'Payment deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
