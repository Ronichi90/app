import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Recycle, CheckCircle, XCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function ManageSubmissions() {
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, pending, approved, rejected

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      const response = await axios.get(`${API}/submissions`);
      setSubmissions(response.data);
    } catch (error) {
      toast.error('Gagal memuat submission');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (submissionId) => {
    try {
      await axios.put(`${API}/submissions/${submissionId}/approve`);
      toast.success('Submission disetujui!');
      fetchSubmissions();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Gagal menyetujui submission');
    }
  };

  const handleReject = async (submissionId) => {
    try {
      await axios.put(`${API}/submissions/${submissionId}/reject`);
      toast.success('Submission ditolak!');
      fetchSubmissions();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Gagal menolak submission');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'approved':
        return (
          <Badge className="bg-emerald-100 text-emerald-700 border-emerald-300">
            <CheckCircle className="w-3 h-3 mr-1" />
            Disetujui
          </Badge>
        );
      case 'rejected':
        return (
          <Badge className="bg-red-100 text-red-700 border-red-300">
            <XCircle className="w-3 h-3 mr-1" />
            Ditolak
          </Badge>
        );
      default:
        return (
          <Badge className="bg-amber-100 text-amber-700 border-amber-300">
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
    }
  };

  const filteredSubmissions = submissions.filter(sub => {
    if (filter === 'all') return true;
    return sub.status === filter;
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50">
        <div className="text-center">
          <Recycle className="w-16 h-16 text-emerald-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Memuat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50">
      {/* Header */}
      <header className="glass border-b border-white/30 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/admin/dashboard')}
              data-testid="back-btn"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <Recycle className="w-8 h-8 text-emerald-600" />
            <span className="text-xl sm:text-2xl font-bold text-emerald-800">Kelola Submission</span>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filter */}
        <div className="flex flex-wrap gap-2 mb-6">
          <Button
            variant={filter === 'all' ? 'default' : 'outline'}
            onClick={() => setFilter('all')}
            className={filter === 'all' ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
            data-testid="filter-all"
          >
            Semua ({submissions.length})
          </Button>
          <Button
            variant={filter === 'pending' ? 'default' : 'outline'}
            onClick={() => setFilter('pending')}
            className={filter === 'pending' ? 'bg-amber-500 hover:bg-amber-600' : ''}
            data-testid="filter-pending"
          >
            Pending ({submissions.filter(s => s.status === 'pending').length})
          </Button>
          <Button
            variant={filter === 'approved' ? 'default' : 'outline'}
            onClick={() => setFilter('approved')}
            className={filter === 'approved' ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
            data-testid="filter-approved"
          >
            Disetujui ({submissions.filter(s => s.status === 'approved').length})
          </Button>
          <Button
            variant={filter === 'rejected' ? 'default' : 'outline'}
            onClick={() => setFilter('rejected')}
            className={filter === 'rejected' ? 'bg-red-500 hover:bg-red-600' : ''}
            data-testid="filter-rejected"
          >
            Ditolak ({submissions.filter(s => s.status === 'rejected').length})
          </Button>
        </div>

        {/* Submissions List */}
        {filteredSubmissions.length > 0 ? (
          <div className="space-y-4" data-testid="submissions-list">
            {filteredSubmissions.map((submission) => (
              <Card key={submission.id} className="glass border-none shadow-lg">
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h3 className="text-lg font-semibold text-emerald-900">
                          {submission.category_name}
                        </h3>
                        {getStatusBadge(submission.status)}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-600">
                        <p>Berat: <span className="font-medium">{submission.weight_kg} kg</span></p>
                        <p>Poin: <span className="font-medium text-emerald-600">{submission.points_earned} poin</span></p>
                        <p>Tanggal: {new Date(submission.submission_date).toLocaleDateString('id-ID')}</p>
                        <p>User ID: <span className="font-mono text-xs">{submission.user_id.slice(0, 8)}...</span></p>
                      </div>
                      {submission.notes && (
                        <p className="text-sm text-gray-600 mt-2">Catatan: <span className="italic">{submission.notes}</span></p>
                      )}
                    </div>
                    {submission.status === 'pending' && (
                      <div className="flex flex-col sm:flex-row gap-2">
                        <Button
                          onClick={() => handleApprove(submission.id)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white"
                          data-testid={`approve-btn-${submission.id}`}
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Setujui
                        </Button>
                        <Button
                          onClick={() => handleReject(submission.id)}
                          variant="destructive"
                          data-testid={`reject-btn-${submission.id}`}
                        >
                          <XCircle className="w-4 h-4 mr-2" />
                          Tolak
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="glass border-none shadow-lg">
            <CardContent className="py-16 text-center">
              <Recycle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Tidak ada submission dengan filter ini</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
