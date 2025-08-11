import React, { use, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import './BookingForm.css';
import axios from 'axios';
import { BASE_URL } from '../config';

const BookingForm = () => {
  const navigate = useNavigate();  
  const { id } = useParams(); // ambil ID dari URL (kalau ada)

  const generateTimeOptions = () => {
    const options = [];
    let hour = 8; // mulai jam 08:00
    let minute = 0;

    while (hour < 23 || (hour === 23 && minute === 0)) {
      const formattedTime = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
      options.push(formattedTime);

      minute += 30;
      if (minute === 60) {
        minute = 0;
        hour++;
      }
    }

    return options;
  };

  const [option_units, setOptionUnits] = useState([]);
  const [option_rooms, setOptionRooms] = useState([]);
  const [consumptionOptions, setConsumptionOptions] = useState([]);
  const [selectedConsumptions, setSelectedConsumptions] = useState([]);
  const [unit, setUnit]  = useState('');
  const [room, setRoom]  = useState('');
  const [capacity, setCapacity] = useState('');
  const [meeting_date, setMeetingDate] = useState('');
  const [meeting_starttime, setStartTime] = useState('');
  const [meeting_endtime, setEndTime] = useState('');
  const [participant_amount, setParticipantAmount] = useState('');
  const [consumption_nominal, setConsumNominal] = useState('');
  const timeOptions = generateTimeOptions();

  const API_UNIT = BASE_URL + '/api_typevar/unit';
  const API_ROOM = BASE_URL + '/api_typevar/room';
  const API_CONSUMPTION = BASE_URL + '/api_typevar/consumptions';
  const API_BOOKING = BASE_URL + `/api_booking/bookingByID/${id}`;

  useEffect(() => {
    if(id){
      axios.get(API_BOOKING)
      .then((res) => {
        console.log("Respon:", res.data);
        const booking = res.data[0];
        setUnit(booking.unit_id ?? "");
        setRoom(booking.room_id ?? "");
        setCapacity(booking.capacity ?? "");
        setMeetingDate(booking.meeting_date?.split("T")[0] ?? ""); // kalau ada waktu, potong jadi YYYY-MM-DD
        // hapus detik biar cocok dengan input type="time"
        setStartTime(booking.meeting_starttime.slice(0, 5));
        setEndTime(booking.meeting_endtime.slice(0, 5));
        setParticipantAmount(booking.participant_amount);
        setSelectedConsumptions(Array.isArray(booking.consumption_type) ? booking.consumption_type : []);
        setConsumNominal(booking.consumption_nominal);
      })
      .catch((err) => {
        console.error(err.message);
      });
    }

    axios.get(API_UNIT)
      .then((res) => {
        console.log("Respon:", res.data);
        setOptionUnits(res.data);
      })
      .catch((err) => {
        console.error(err.message);
      });
      
    axios.get(API_ROOM)
      .then((res) => {
        console.log("Respon:", res.data);
        setOptionRooms(res.data);
      })
      .catch((err) => {
        console.error(err.message);
      });

    axios.get(API_CONSUMPTION)
      .then((res) => {
        setConsumptionOptions(res.data);
      })
      .catch((err) => {
        console.error("Gagal ambil data konsumsi:", err.message);
      });

  }, [id]);


  const selectRoom = (e) => {
    const selectedRoomId = e.target.value;
    setRoom(selectedRoomId);

    const API_SelectRoom = BASE_URL + `/api_typevar/room_capacity?id=${selectedRoomId}`;
    axios.get(API_SelectRoom)
      .then((res) => {
        console.log("Respon:", res.data.capacity);
        setCapacity(res.data.capacity);
      })
      .catch((err) => {
        console.error(err.message);
      });
  }

  const handleConsumptionChange = (e) => {
    const value = e.target.value;
    const checked = e.target.checked;

    setSelectedConsumptions((prev) =>
      checked
        ? [...prev, value]
        : prev.filter((item) => item !== value)
    );
  };

  useEffect(() => {
    if (meeting_starttime && meeting_endtime && meeting_endtime <= meeting_starttime) {
      alert("Jam selesai harus lebih dari jam mulai");
      setEndTime('');
    }
  }, [meeting_starttime, meeting_endtime]);

  const handleCancel = () => {
    navigate('/');
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const endpoint = BASE_URL + '/api_booking';

    // Validasi dasar
    if (!room || !unit || !meeting_starttime || !meeting_endtime || !meeting_date) {
      alert("Mohon lengkapi semua data wajib.");
      return;
    }

    const data = {
      id: id,
      unit_id: unit,
      room_id: room,
      capacity: capacity,
      meeting_date: meeting_date,
      meeting_starttime: meeting_starttime,
      meeting_endtime: meeting_endtime,
      participant_amount: participant_amount,
      consumption_type: selectedConsumptions,
      consumption_nominal: consumption_nominal
    };

    var config = {
      method: 'POST',
      url: endpoint,
      headers: { 
        'Content-Type': 'application/json'
      },
      data : data
    };

    axios(config).then(function (response) {
      // console.log(response.data);
      navigate('/'); 
    })
    .catch(function (error) {
      alert("Terjadi kesalahan saat menyimpan.");
      console.log(error);
    });
  };

  return (
    <div className="container">
      <div className="form-card">
        <h2 className="form-title">Ruang Meeting</h2>
        <nav className="breadcrumb">Ruang Meeting &gt; Pesan Ruangan</nav>

        {/* Informasi Ruang Meeting */}
        <div className="section">
          <h3 className="section-title">Informasi Ruang Meeting</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Unit <span className="required">*</span></label>
              <select onChange={(e) => setUnit(e.target.value)} value={unit}>
                <option>Pilih Unit</option>
                {option_units.map(unit => (
                  <option key={unit.id} value={unit.id}>{unit.name}</option>
                ))}
              </select>

            </div>
            <div className="form-group">
              <label>Pilihan Ruangan Meeting <span className="required">*</span></label>
              <select onChange={selectRoom} value={room}>
                <option>Pilih Ruangan Meeting</option>
                {option_rooms.map(room => (
                  <option key={room.id} value={room.id}>{room.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group full-width">
              <label>Kapasitas Ruangan</label>
              <input type="text" readOnly value={capacity} placeholder="Kapasitas Ruangan" />
            </div>
          </div>
        </div>

        {/* Informasi Rapat */}
        <div className="section">
          <h3 className="section-title">Informasi Rapat</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Tanggal Rapat <span className="required">*</span></label>
              <input type="date" value={meeting_date} onChange={(e) => setMeetingDate(e.target.value)}/>
            </div>
            <div className="form-group">
              <label>Pilihan Waktu Mulai <span className="required">*</span></label>
              <select value={meeting_starttime} onChange={(e) => setStartTime(e.target.value)}>
                <option value="">-- Pilih Jam Mulai --</option>
                {timeOptions.map((time, index) => (
                  <option key={index} value={time}>{time}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Waktu Selesai <span className="required">*</span></label>
              <select value={meeting_endtime} onChange={(e) => setEndTime(e.target.value)}>
                <option value="">-- Pilih Jam Selesai --</option>
                {timeOptions.map((time, index) => (
                  <option key={index} value={time}>{time}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Jumlah Peserta</label>
              <input type="number" value={participant_amount} min={0} onChange={(e) => setParticipantAmount(e.target.value)} placeholder="Masukkan Jumlah Peserta" />
            </div>
            <div className="form-group">
              <label>Jenis Konsumsi</label>
              <div className="checkbox-group">
                {consumptionOptions.map((item) => (
                  <label key={item.id}>
                    <input
                      type="checkbox"
                      value={item.id}
                      checked={selectedConsumptions.includes(item.id)}
                      onChange={handleConsumptionChange}
                    />
                    {item.name}
                  </label>
                ))}
              </div>
            </div>
            <div className="form-group full-width">
              <label>Nominal Konsumsi</label>
              <div className="input-group">
                <span className="prefix">Rp</span>
                <input type="number" value={consumption_nominal} min={0} onChange={(e) => setConsumNominal(e.target.value)}/>
              </div>
            </div>
          </div>
          <div className="form-actions">
            <button className="btn-cancel" onClick={handleCancel}>Batal</button>
            <button className="btn-save" onClick={handleSubmit}>Simpan</button>
          </div>
        </div>
      </div>
    </div>
  );
}


export default BookingForm;