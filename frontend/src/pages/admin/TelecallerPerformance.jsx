import React, { useEffect, useState } from 'react';
import { Trophy, Phone, Calendar, TrendingUp, UserCheck, BarChart3, Award, Target, Users, ChevronDown, ChevronUp } from 'lucide-react';
import api from '../../api/axios';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';

interface TelecallerStats {
  _id: string;
  name: string;
  totalLeads: number;
  totalCalls: number;
  weekCalls: number;
  converted: number;
  conversionRate: number;
  statusBreakdown?: Record<string, number>;
  temperatureBreakdown?: Record<string, number>;
}

interface PerformanceData {
  totalLeads: number;
  totalCalls: number;
  weekCalls: number;
  converted: number;
  conversionRate: number;
  statusBreakdown?: Record<string, number>;
  temperatureBreakdown?: Record<string, number>;
  telecallers?: TelecallerStats[];
}

interface LeaderboardEntry {
  _id: string;
  name: string;
  conversions: number;
  assigned: number;
  conversionRate: number;
}

const CallPerformance: React.FC = () => {
  const [perf, setPerf] = useState<PerformanceData | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTelecaller, setSelectedTelecaller] = useState<string>('all');
  const [expandedTelecaller, setExpandedTelecaller] = useState<string | null>(null);
  
  const user = useSelector((state: RootState) => state.auth.user);
  const isAdmin = ['super_admin', 'sub_admin'].includes(user?.role || '');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [pRes, lRes] = await Promise.all([
          api.get('/telecaller/performance'),
          api.get('/telecaller/leaderboard')
        ]);
        setPerf(pRes.data.data);
        setLeaderboard(lRes.data.data);
      } catch (err) {
        console.error('Failed to fetch performance data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <Loader size={48} />;
  if (!perf) return (
    <div className="text-center py-12 text-gray-500">
      <BarChart3 size={48} className="mx-auto mb-4 opacity-30" />
      <p>No performance data available.</p>
    </div>
  );

  // Filter telecaller data
  const getFilteredTelecallers = () => {
    if (!perf.telecallers) return [];
    if (selectedTelecaller === 'all') return perf.telecallers;
    return perf.telecallers.filter(t => t._id === selectedTelecaller);
  };

  const getStatusColor = (status: string): 'success' | 'danger' | 'warning' | 'info' | 'default' => {
    const map: Record<string, any> = {
      'converted': 'success',
      'interested': 'info',
      'follow_up': 'warning',
      'not_interested': 'danger',
      'lost': 'danger',
      'contacted': 'default',
      'not_contacted': 'default',
    };
    return map[status] || 'default';
  };

  const getTemperatureIcon = (temp: string) => {
    const map: Record<string, string> = {
      'hot': '🔥',
      'warm': '🟡',
      'cold': '❄️',
    };
    return map[temp] || '❄️';
  };

  const filteredTelecallers = getFilteredTelecallers();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Trophy size={24} className="text-yellow-500" />
            {isAdmin ? 'Telecaller Performance' : 'Call Performance'}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            {isAdmin 
              ? 'Monitor and track all telecallers performance metrics'
              : 'Track your call metrics and conversion performance'
            }
          </p>
        </div>
        {isAdmin && perf.telecallers && (
          <div className="flex items-center gap-2">
            <Users size={18} className="text-gray-400" />
            <select
              value={selectedTelecaller}
              onChange={(e) => setSelectedTelecaller(e.target.value)}
              className="input-field w-auto text-sm py-1"
            >
              <option value="all">All Telecallers</option>
              {perf.telecallers.map((t) => (
                <option key={t._id} value={t._id}>{t.name}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Overall Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Leads</p>
              <p className="text-2xl font-bold">{perf.totalLeads}</p>
            </div>
            <div className="p-3 rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
              <Users size={22} />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Calls</p>
              <p className="text-2xl font-bold">{perf.totalCalls}</p>
            </div>
            <div className="p-3 rounded-xl bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400">
              <Phone size={22} />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Converted</p>
              <p className="text-2xl font-bold text-green-600">{perf.converted}</p>
            </div>
            <div className="p-3 rounded-xl bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400">
              <UserCheck size={22} />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Conversion Rate</p>
              <p className="text-2xl font-bold text-primary-600">
                {perf.conversionRate}%
              </p>
            </div>
            <div className="p-3 rounded-xl bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400">
              <Target size={22} />
            </div>
          </div>
        </div>
      </div>

      {/* Admin: Individual Telecaller Stats */}
      {isAdmin && perf.telecallers && perf.telecallers.length > 0 && (
        <div className="card">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Users size={18} className="text-primary-600" />
            Individual Telecaller Performance
          </h3>
          <div className="space-y-3">
            {filteredTelecallers.map((tc) => (
              <div key={tc._id} className="border border-gray-100 dark:border-gray-800 rounded-lg overflow-hidden">
                <button
                  onClick={() => setExpandedTelecaller(expandedTelecaller === tc._id ? null : tc._id)}
                  className="w-full flex items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 font-semibold text-sm">
                      {tc.name?.[0]}
                    </div>
                    <div>
                      <p className="font-medium">{tc.name}</p>
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        <span>{tc.totalLeads} leads</span>
                        <span>•</span>
                        <span>{tc.totalCalls} calls</span>
                        <span>•</span>
                        <span className="text-green-600">{tc.converted} converted</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      tc.conversionRate >= 50 ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                      tc.conversionRate >= 30 ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                      'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
                    }`}>
                      {tc.conversionRate}% conversion
                    </span>
                    {expandedTelecaller === tc._id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </div>
                </button>

                {expandedTelecaller === tc._id && (
                  <div className="p-3 bg-gray-50 dark:bg-gray-800/30 border-t border-gray-100 dark:border-gray-800">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Status Breakdown */}
                      {tc.statusBreakdown && Object.keys(tc.statusBreakdown).length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-gray-500 mb-2">Status Breakdown</p>
                          <div className="space-y-1">
                            {Object.entries(tc.statusBreakdown).map(([status, count]) => (
                              <div key={status} className="flex items-center gap-2 text-sm">
                                <Badge variant={getStatusColor(status)} className="text-xs w-24 text-center">
                                  {status.replace('_', ' ')}
                                </Badge>
                                <span className="text-gray-600">{count}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {/* Temperature Breakdown */}
                      {tc.temperatureBreakdown && Object.keys(tc.temperatureBreakdown).length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-gray-500 mb-2">Temperature Distribution</p>
                          <div className="space-y-1">
                            {Object.entries(tc.temperatureBreakdown).map(([temp, count]) => (
                              <div key={temp} className="flex items-center gap-2 text-sm">
                                <span className="w-24">{getTemperatureIcon(temp)} {temp}</span>
                                <span className="text-gray-600">{count}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Breakdown Charts (for telecaller view) */}
      {!isAdmin && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Status Breakdown */}
          <div className="card">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <BarChart3 size={18} className="text-primary-600" />
              Call Status Breakdown
            </h3>
            {perf.statusBreakdown && Object.keys(perf.statusBreakdown).length > 0 ? (
              <div className="space-y-2">
                {Object.entries(perf.statusBreakdown).map(([status, count]) => (
                  <div key={status} className="flex items-center gap-3">
                    <Badge variant={getStatusColor(status)} className="w-28 text-center text-xs">
                      {status.replace('_', ' ')}
                    </Badge>
                    <div className="flex-1 h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary-600 rounded-full transition-all"
                        style={{
                          width: `${perf.totalLeads > 0 ? (count / perf.totalLeads) * 100 : 0}%`,
                        }}
                      />
                    </div>
                    <span className="text-sm font-medium min-w-[40px] text-right">{count}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400">No status data available yet.</p>
            )}
          </div>

          {/* Temperature Breakdown */}
          <div className="card">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <TrendingUp size={18} className="text-primary-600" />
              Lead Temperature Distribution
            </h3>
            {perf.temperatureBreakdown && Object.keys(perf.temperatureBreakdown).length > 0 ? (
              <div className="space-y-2">
                {Object.entries(perf.temperatureBreakdown).map(([temp, count]) => (
                  <div key={temp} className="flex items-center gap-3">
                    <span className="w-16 text-sm font-medium">
                      {getTemperatureIcon(temp)} {temp}
                    </span>
                    <div className="flex-1 h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          temp === 'hot' ? 'bg-red-500' :
                          temp === 'warm' ? 'bg-yellow-500' :
                          'bg-blue-500'
                        } transition-all`}
                        style={{
                          width: `${perf.totalLeads > 0 ? (count / perf.totalLeads) * 100 : 0}%`,
                        }}
                      />
                    </div>
                    <span className="text-sm font-medium min-w-[40px] text-right">{count}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400">No temperature data available yet.</p>
            )}
          </div>
        </div>
      )}

      {/* Leaderboard */}
      <div className="card">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Award size={18} className="text-yellow-500" />
          {isAdmin ? 'Telecaller Leaderboard' : 'Leaderboard'}
          <span className="text-xs font-normal text-gray-400 ml-2">
            {isAdmin ? 'All telecallers' : 'Top 10 performers'}
          </span>
        </h3>

        {leaderboard.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-6">
            No leaderboard data available yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-800">
                  <th className="px-3 py-2 w-12">#</th>
                  <th className="px-3 py-2">Name</th>
                  <th className="px-3 py-2 text-center">Assigned</th>
                  <th className="px-3 py-2 text-center">Conversions</th>
                  <th className="px-3 py-2 text-center">Conversion Rate</th>
                  <th className="px-3 py-2 text-center">Badge</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((entry, index) => {
                  const isTop3 = index < 3;
                  const medalColors = ['text-yellow-500', 'text-gray-400', 'text-amber-600'];

                  return (
                    <tr
                      key={entry._id}
                      className={`border-b border-gray-50 dark:border-gray-800/50 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors ${
                        isTop3 ? 'bg-primary-50/30 dark:bg-primary-900/10' : ''
                      }`}
                    >
                      <td className="px-3 py-3 font-bold">
                        {isTop3 ? (
                          <span className={`text-lg ${medalColors[index]}`}>
                            {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
                          </span>
                        ) : (
                          <span className="text-gray-500">{index + 1}</span>
                        )}
                      </td>
                      <td className="px-3 py-3 font-medium">{entry.name}</td>
                      <td className="px-3 py-3 text-center text-gray-500">{entry.assigned}</td>
                      <td className="px-3 py-3 text-center font-bold text-primary-600">
                        {entry.conversions}
                      </td>
                      <td className="px-3 py-3 text-center">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          entry.conversionRate >= 50 ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                          entry.conversionRate >= 30 ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                          'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
                        }`}>
                          {entry.conversionRate}%
                        </span>
                      </td>
                      <td className="px-3 py-3 text-center">
                        {entry.conversionRate >= 50 && (
                          <Badge variant="success">⭐ Star</Badge>
                        )}
                        {entry.conversionRate >= 30 && entry.conversionRate < 50 && (
                          <Badge variant="info">📈 Rising</Badge>
                        )}
                        {entry.conversionRate < 30 && entry.conversions > 0 && (
                          <Badge variant="default">📚 Learning</Badge>
                        )}
                        {entry.conversions === 0 && (
                          <Badge variant="default">⏳ Pending</Badge>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default CallPerformance;