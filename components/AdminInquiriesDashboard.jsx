'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/lib/LanguageContext';

export default function AdminInquiriesDashboard({ initialTab = 'all' }) {
  const { lang } = useLanguage();
  const isBn = lang === 'bn';
  const [activeTab, setActiveTab] = useState(initialTab);
  const [flights, setFlights] = useState([]);
  const [umrah, setUmrah] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadInquiries = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/inquiries?type=all', {
        cache: 'no-store',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to load inquiries.');
      setFlights(Array.isArray(data?.flights) ? data.flights : []);
      setUmrah(Array.isArray(data?.umrah) ? data.umrah : []);
      setError('');
    } catch (loadError) {
      setError(
        isBn
          ? 'বুকিংয়ের তথ্য লোড করা যায়নি। অ্যাডমিন লগইন ও ডেটাবেস সংযোগ পরীক্ষা করুন।'
          : loadError.message || 'Unable to load booking records.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInquiries();
  }, [isBn]);

  const handleStatusChange = async (source, id, status) => {
    try {
      const response = await fetch('/api/admin/inquiries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source, id, status }),
      });
      if (!response.ok) throw new Error('Failed to update booking status.');
      await loadInquiries();
    } catch (updateError) {
      setError(
        isBn
          ? 'বুকিংয়ের অবস্থা আপডেট করা যায়নি। আবার চেষ্টা করুন।'
          : updateError.message
      );
    }
  };

  const formatBDT = (amount) => `৳${Number(amount || 0).toLocaleString('en-US')}`;

  return (
    <div className="admin-inq-wrap">
      <div className="admin-inq-header">
        <h2>{isBn ? 'ফ্লাইট ও ওমরাহ বুকিং' : 'Flight & Umrah Bookings'}</h2>
        <div className="admin-inq-tabs">
          <button
            type="button"
            className={activeTab === 'all' ? 'active' : ''}
            onClick={() => setActiveTab('all')}
          >
            {isBn ? 'সব' : 'All'} ({flights.length + umrah.length})
          </button>
          <button
            type="button"
            className={activeTab === 'flights' ? 'active' : ''}
            onClick={() => setActiveTab('flights')}
          >
            {isBn ? 'ফ্লাইট বুকিং' : 'Flight Bookings'} ({flights.length})
          </button>
          <button
            type="button"
            className={activeTab === 'umrah' ? 'active' : ''}
            onClick={() => setActiveTab('umrah')}
          >
            {isBn ? 'ওমরাহ বুকিং' : 'Umrah Bookings'} ({umrah.length})
          </button>
        </div>
      </div>

      {loading ? (
        <p>{isBn ? 'বুকিংয়ের তথ্য লোড হচ্ছে...' : 'Loading bookings...'}</p>
      ) : error ? (
        <p className="inq-error" role="alert">{error}</p>
      ) : (
        <>
          {(activeTab === 'all' || activeTab === 'flights') && (
            <div className="inq-block">
              <h3>{isBn ? 'ফ্লাইট বুকিংয়ের তথ্য' : 'Flight Booking Records'}</h3>
              <div className="inq-table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Ref</th>
                      <th>Customer</th>
                      <th>Route & Dates</th>
                      <th>Flight & Class</th>
                      <th>Cost</th>
                      <th>Mail</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {flights.map((row) => (
                      <tr key={row.id}>
                        <td>{row.reference_code}</td>
                        <td>
                          <strong>{row.customer_name}</strong>
                          <div>{row.customer_phone}</div>
                          <div>{row.customer_email}</div>
                        </td>
                        <td>
                          {row.from_route} → {row.to_route}
                          <div>
                            {row.depart_date}
                            {row.return_date && row.return_date !== 'N/A'
                              ? ` ↔ ${row.return_date}`
                              : ''}
                          </div>
                        </td>
                        <td>
                          {row.airline}
                          <div>
                            {row.cabin_class} • {row.travelers} pax
                          </div>
                        </td>
                        <td>
                          <strong>{formatBDT(row.total_flight_cost)}</strong>
                        </td>
                        <td>{row.email_sent ? 'Sent ✓' : 'Pending'}</td>
                        <td>
                          <select
                            value={row.status || 'new'}
                            onChange={(e) =>
                              handleStatusChange('flight', row.id, e.target.value)
                            }
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                    {flights.length === 0 && (
                      <tr><td colSpan={7}>{isBn ? 'কোনো ফ্লাইট বুকিং পাওয়া যায়নি।' : 'No flight bookings found.'}</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {(activeTab === 'all' || activeTab === 'umrah') && (
            <div className="inq-block">
              <h3>{isBn ? 'ওমরাহ প্যাকেজ বুকিংয়ের তথ্য' : 'Umrah Package Bookings'}</h3>
              <div className="inq-table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Ref</th>
                      <th>Customer</th>
                      <th>Package & Duration</th>
                      <th>Hotels & Transport</th>
                      <th>Total Cost</th>
                      <th>Mail</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {umrah.map((row) => (
                      <tr key={row.id}>
                        <td>{row.reference_code}</td>
                        <td>
                          <strong>{row.customer_name}</strong>
                          <div>{row.customer_phone}</div>
                          <div>{row.customer_email}</div>
                        </td>
                        <td>
                          <strong>{row.package_name}</strong>
                          <div>
                            {row.duration_days} Days • {row.travelers} pax
                          </div>
                        </td>
                        <td>
                          <div>Makkah: {row.makkah_hotel}</div>
                          <div>Madinah: {row.madinah_hotel}</div>
                          <div>{row.transport_type}</div>
                        </td>
                        <td>
                          <strong>{formatBDT(row.total_package_cost)}</strong>
                        </td>
                        <td>{row.email_sent ? 'Sent ✓' : 'Pending'}</td>
                        <td>
                          <select
                            value={row.status || 'new'}
                            onChange={(e) =>
                              handleStatusChange('umrah', row.id, e.target.value)
                            }
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                    {umrah.length === 0 && (
                      <tr><td colSpan={7}>{isBn ? 'কোনো ওমরাহ বুকিং পাওয়া যায়নি।' : 'No Umrah bookings found.'}</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      <style jsx>{`
        .admin-inq-wrap {
          padding: 20px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
        }
        .inq-error {
          padding: 12px 14px;
          border: 1px solid #fca5a5;
          border-radius: 8px;
          background: #fef2f2;
          color: #b91c1c;
        }
        .admin-inq-header {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 18px;
        }
        .admin-inq-tabs {
          display: flex;
          gap: 8px;
        }
        .admin-inq-tabs button {
          padding: 7px 12px;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          background: #f8fafc;
          font-weight: 700;
          cursor: pointer;
        }
        .admin-inq-tabs button.active {
          background: #1d5ce6;
          color: #ffffff;
          border-color: #1d5ce6;
        }
        .inq-block {
          margin-bottom: 24px;
        }
        .inq-table-scroll {
          overflow-x: auto;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.84rem;
        }
        th,
        td {
          padding: 10px 12px;
          border: 1px solid #e2e8f0;
          text-align: left;
          vertical-align: top;
        }
        th {
          background: #f1f5f9;
          font-weight: 700;
        }
      `}</style>
    </div>
  );
}
