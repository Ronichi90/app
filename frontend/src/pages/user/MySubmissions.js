import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Recycle, CheckCircle, XCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function MySubmissions() {
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      const response = await axios.get(`${API}/submissions/user`);
      setSubmissions(response.data);
    } catch (error) {
      toast.error('Gagal memuat riwayat submission');
    } finally {
      setLoading(false);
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
              onClick={() => navigate('/user/dashboard')}
              data-testid="back-btn"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <Recycle className="w-8 h-8 text-emerald-600" />
            <span className="text-xl sm:text-2xl font-bold text-emerald-800">Riwayat Submission</span>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {submissions.length > 0 ? (
          <div className="space-y-4" data-testid="submissions-list">
            {submissions.map((submission) => (
              <Card key={submission.id} className="glass border-none shadow-lg card-hover">
                <CardContent className="p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h3 className="text-lg font-semibold text-emerald-900">
                          {submission.category_name}
                        </h3>
                        {getStatusBadge(submission.status)}
                      </div>
                      <div className="space-y-1 text-sm text-gray-600">
                        <p>Berat: <span className="font-medium">{submission.weight_kg} kg</span></p>
                        <p>Poin: <span className="font-medium text-emerald-600">{submission.points_earned} poin</span></p>
                        <p>Tanggal: {new Date(submission.submission_date).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        })}</p>
                        {submission.notes && (
                          <p>Catatan: <span className="italic">{submission.notes}</span></p>
                        )}
                      </div>
                    </div>
                    {submission.status === 'approved' && (
                      <div className="flex items-center justify-center sm:justify-end">
                        <div className="bg-emerald-100 rounded-full p-4">
                          <CheckCircle className="w-8 h-8 text-emerald-600" />
                        </div>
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
              <p className="text-gray-600 mb-4">Belum ada riwayat submission</p>
              <Button
                onClick={() => navigate('/user/submit')}
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
                data-testid="submit-waste-btn"
              >
                Setor Sampah Sekarang
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
