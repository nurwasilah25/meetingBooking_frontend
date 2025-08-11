import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './BookingList.css';
import axios from 'axios';
import { BASE_URL } from '../config';


const BookingList = () => {
  const navigate = useNavigate();
  
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalData, setTotalData] = useState(0);
  const itemsPerPage = 8; // jumlah data per halaman
  const [sortedData, setSortedData] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });


  useEffect(() => {
    fetchData(currentPage)
  }, [currentPage]);

  const fetchData = async (page) => {
    const API_SELECT = BASE_URL + `/api_booking?page=${page}&limit=${itemsPerPage}`;
    try {
      axios.get(API_SELECT)
      .then((res) => {
        console.log("Respon:", res.data);
        setData(res.data.data);
        setTotalData(res.data.total);
      })
      .catch((err) => {
        console.error(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
    } catch (err) {
      console.error(err);
    }
  };

  const totalPages = Math.ceil(totalData / itemsPerPage);

  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }

    const sorted = [...data].sort((a, b) => {
      if (typeof a[key] === "number") {
        return direction === "asc" ? a[key] - b[key] : b[key] - a[key];
      }
      return direction === "asc"
        ? String(a[key]).localeCompare(String(b[key]))
        : String(b[key]).localeCompare(String(a[key]));
    });

    setData(sorted);
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return "⇅";
    return sortConfig.direction === "asc" ? "↑" : "↓";
  };

  const handlePesanClick = () => {
    navigate('/booking');
  };

  const handleEdit = (id) => {
    navigate(`/booking/${id}`);
  }

  const handleDelete = (id) => {
    const API_DELETE = BASE_URL + `/api_booking/deleteData/${id}`
    if (!window.confirm("Yakin mau hapus data ini?")) return;

    axios.delete(API_DELETE)
    .then(() => {
      alert("Data berhasil dihapus");
      setData((prev) => prev.filter((b) => b.id !== id)); // update list tanpa reload
    })
    .catch((err) => {
      console.error(err);
      alert("Gagal menghapus data");
    });
  }

  return (
    <div className="container">
      <div className="header">
        <h2>Ruang Meeting</h2>
        {/* <p>Ruang Meeting</p> */}
        <button className="pesan-button" onClick={handlePesanClick}>+ Pesan Ruangan</button>
      </div>

      <div className="table-wrapper">
        {loading ? (
          <p>Loading data...</p>
        ) : (
          <table className="meeting-table">
            <thead>
              <tr>
                <th onClick={() => handleSort("unit_name")}>
                  UNIT {getSortIcon("unit_name")}
                </th>
                <th onClick={() => handleSort("room_name")}>
                  RUANG MEETING {getSortIcon("room_name")}
                </th>
                <th onClick={() => handleSort("capacity")}>
                  KAPASITAS {getSortIcon("capacity")}
                </th>
                <th onClick={() => handleSort("meeting_date")}>
                  TANGGAL RAPAT {getSortIcon("meeting_date")}
                </th>
                <th onClick={() => handleSort("meeting_starttime")}>
                  WAKTU {getSortIcon("meeting_starttime")}
                </th>
                <th style={{width:"10%"}} onClick={() => handleSort("participant_amount")}>
                  JUMLAH PESERTA {getSortIcon("participant_amount")}
                </th>
                <th onClick={() => handleSort("consum_name")}>
                  JENIS KONSUMSI {getSortIcon("consum_name")}
                </th>
                <th>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {data.length > 0 ? (
                data.map((row, idx) => (
                  <tr key={idx}>
                    <td>{row.unit_name}</td>
                    <td>{row.room_name.trim()}</td>
                    <td>{row.capacity}</td>
                    <td>{row.meeting_date}</td>
                    <td>{row.meeting_starttime} s/d {row.meeting_endtime}</td>
                    <td>{row.participant_amount}</td>
                    <td>{row.consum_name}</td>
                    <td>
                      <button
                        onClick={() => handleEdit(row.id)}
                        className="btn btn-warning btn-sm">                      
                        <i className="bi bi-pencil"></i>
                      </button>
                      &nbsp;
                      <button
                        onClick={() => handleDelete(row.id)}
                        className="btn btn-danger btn-sm">
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8">Data tidak tersedia</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
        <br></br>
        {/* Info jumlah data */}
        <div class="table-header">
            <div class="showing-info">
                Showing {(currentPage - 1) * itemsPerPage + 1} – {Math.min(currentPage * itemsPerPage, totalData)} of {totalData}
            </div>
            <div className='pagination'>
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
              >
                Back
              </button>

              {[...Array(totalPages)].map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentPage(index + 1)}
                  style={{
                    fontWeight: currentPage === index + 1 ? "bold" : "normal",
                  }}
                >
                  {index + 1}
                </button>
              ))}

              <button
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </div>
        </div>

        {/* Pagination */}
        
        </div>
    </div>
  );
};

export default BookingList;
