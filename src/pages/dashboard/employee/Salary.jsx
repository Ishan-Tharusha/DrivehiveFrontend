import axios from "axios";
import { useEffect, useState } from "react";
import { BallTriangle } from "react-loader-spinner";
import * as XLSX from "xlsx";
import Modal from 'react-modal';
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { validateFormData} from '../../../helper/index'
import {  toast } from 'react-toastify';
import React from "react";



function Salary() {
  const INITIAL_SALARY_FORM = {
    _id: { value: "", isRequired: false, disable: false, readonly: false, validator: "text", error: "" },
    name: { value: "", isRequired: false, disable: false, readonly: false, validator: "text", error: "" },
    user: { value: "", isRequired: true, disable: false, readonly: false, validator: "text", error: "" },
    basic: { value: "", isRequired: true, disable: true, readonly: true, validator: "number", error: "" },
    salary: { value: "", isRequired: true, disable: true, readonly: true, validator: "number", error: "" },
    month: { value: "", isRequired: true, disable: false, readonly: false, validator: "number", error: "", min: 1, max: 12 },
    year: { value: "", isRequired: true, disable: false, readonly: false, validator: "number", error: "" },
    deductions: { value: 8, isRequired: false, disable: true, readonly: true, validator: "number", error: "" },
    bonus: { value: "", isRequired: false, disable: false, readonly: false, validator: "number", error: "", min: 0, max: 100 },
  };
  
  const [salaries, setSalaries] = useState([]);
  const [filteredSalaries, setFilteredSalaries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [salaryForm, setSalaryForm] = useState(INITIAL_SALARY_FORM);
  const [allUsers, setAllUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDate, setSelectedDate] = useState(null);
  const [mode, setMode] = useState("");
  

  useEffect(() => {

    fetchSalaries();
  }, []);

  const fetchSalaries = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/salaries");
      setSalaries(response.data);
      setFilteredSalaries(response.data);
      setIsLoading(false);
    } catch (err) {
      setError(err);
      setIsLoading(false);
    }
  };
  const fetchUsersWithoutSalary = async (month, year) => {
    try {
      const response = await axios.get(`/api/salaries/users-without-salary?month=${month}&year=${year}`);
      setAllUsers(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  const downloadExcel = () => {
    console.log("salaries",salaries)
    const usersData = salaries.map((salary, index) => ({
        "No": index + 1,
        "Name": salary.user.name,
        "Email": salary.user.email,
        "Salary": salary.salary,
        "Basic Salary": salary.basic,
        "Deductions":salary.deductions,
        "Bonus %": salary.bonus,
        "userType": salary.userType,
    }));

    const worksheet = XLSX.utils.json_to_sheet(usersData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Driver_Attendance");

    // Define a date for file naming
    let date = new Date().toISOString().slice(0, 10);

    // Trigger the download
    XLSX.writeFile(workbook, `Driver_Attendance_${date}.xlsx`);
  };

  const openModal = () => {
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSalaryForm(INITIAL_SALARY_FORM);
  };

  const handleInputChange = (field, value) => {
    setSalaryForm(prevState => ({
      ...prevState,
      [field]: {
        ...prevState[field],
        value: value
      }
    }));

    if (field === 'bonus') {
      calculateFinalSalary(salaryForm.basic.value, value);
    }
  };

  const handleDateChange = (date) => {
    const month = date.getMonth() + 1;
    const year = date.getFullYear();
    setSalaryForm(prevState => ({
      ...prevState,
      month: {
        ...prevState.month,
        value: month
      },
      year: {
        ...prevState.year,
        value: year
      }
    }));
    fetchUsersWithoutSalary(month, year);
  };

  const handleUserChange = (userId) => {
    const selectedUser = allUsers.find(user => user._id === userId);
    const basicSalary = selectedUser.basicSalary;

    setSalaryForm(prevState => ({
      ...prevState,
      user: {
        ...prevState.user,
        value: userId
      },
      basic: {
        ...prevState.basic,
        value: basicSalary
      },
      salary: {
        ...prevState.salary,
        value: calculateFinalSalary(basicSalary, salaryForm.bonus.value)
      }
    }));
  };

  const calculateFinalSalary = (basic, bonus) => {
    const bonusAmount = (basic * bonus) / 100;
    const deductions = (basic * 8) / 100;
    const finalSalary = basic + bonusAmount - deductions;
    setSalaryForm(prevState => ({
      ...prevState,
      salary: {
        ...prevState.salary,
        value: finalSalary
      }
    }));
    return finalSalary;
  };

  const handleAddSalary = async (e) => {
    e.preventDefault();
    const [ validatedData,isValid  ] = await validateFormData(salaryForm);
    console.log("first",isValid,validatedData)
  if(mode === "edit"){
    if(isValid){
      const payload={
        user: validatedData.user.value,
        salary: validatedData.salary.value,
        bonus: validatedData.bonus.value,
      }
      try {
      const response = await axios.put(`http://localhost:5000/api/salaries/${salaryForm._id.value}`,payload);
      console.log("response",response)
      fetchSalaries()
      toast.success("Salary updated successfully")
      closeModal();
      } catch (error) {
        toast.error(error.response.data.message)
        console.log("responseErr",error.response.data.message)
  
      }
    
    }
  }else{
    if(isValid){
     
      const payload={
        user: validatedData.user.value,
        basic: validatedData.basic.value,
        salary: validatedData.salary.value,
        month: validatedData.month.value,
        year: validatedData.year.value,
        deductions: (validatedData.basic.value * 8) / 100,
        bonus: validatedData.bonus.value,
        userType: allUsers.find(u => u._id === validatedData.user.value).role,
      }
      try {
      const response = await axios.post(`/api/salaries/`,payload);
      console.log("response",response)
      fetchSalaries()
      toast.success("Salary added successfully")
      closeModal();
      } catch (error) {
        toast.error(error.response.data.message)
        console.log("responseErr",error.response.data.message)
  
      }
    
    }
  }
  };
  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    filterData(e.target.value, selectedDate);
  };
  const handleDateChange2 = (date) => {
    setSelectedDate(date);
    filterData(searchQuery, date);
  };

  const filterData = (searchQuery, date) => {
    let filtered = salaries;

    if (searchQuery) {
      filtered = filtered.filter(item => item.user.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }

    if (date) {
      const month = date.getMonth() + 1;
      const year = date.getFullYear();
      filtered = filtered.filter(item => item.month === month && item.year === year);
    }

    setFilteredSalaries(filtered);
  };


const handleDelete= async (id) => {
  try {
    await axios.delete(`http://localhost:5000/api/salaries/${id}`);
      fetchSalaries()
  } catch (err) {
    console.error(err);
  }
}
const handleEdit = async (id) => {
  setMode("edit")
  const response = await axios.get(`http://localhost:5000/api/salaries/${id}`);
  console.log("editData",response.data)
  setSalaryForm({
    _id: { value: response.data._id, isRequired: false, disable: true, readonly: true, validator: "text", error: "" },
    name: { value: response.data.user.name, isRequired: false, disable: true, readonly: true, validator: "text", error: "" },
    user: { value: response.data.user._id, isRequired: true, disable: true, readonly: true, validator: "text", error: "" },
    basic: { value: response.data.basic, isRequired: true, disable: true, readonly: true, validator: "number", error: "" },
    salary: { value: response.data.salary, isRequired: true, disable: true, readonly: true, validator: "number", error: "" },
    month: { value: response.data.month, isRequired: true, disable: false, readonly: false, validator: "number", error: "", min: 1, max: 12 },
    year: { value: response.data.year, isRequired: true, disable: false, readonly: false, validator: "number", error: "" },
    deductions: { value: 8, isRequired: false, disable: true, readonly: true, validator: "number", error: "" },
    bonus: { value: response.data.bonus, isRequired: false, disable: false, readonly: false, validator: "number", error: "", min: 0, max: 100 },
  })
  setIsModalOpen(true);

}

const handleAdd = () => {
  setMode("add")
  openModal();
}


  if (isLoading) {
    return (
      <div className="center-spinner">
        <BallTriangle
          height={100}
          width={100}
          radius={5}
          color="#4fa94d"
          ariaLabel="ball-triangle-loading"
          visible={true}
        />
      </div>
    );
  }

  if (error) {
    return <div>Error: {error.message}</div>;
  }

  return (
    <div>
      <div className="d-flex justify-content-between mb-4">

      <div style={{display:"flex"}}>
          <input
            type="text"
            placeholder="Search by name"
            value={searchQuery}
            onChange={handleSearchChange}
            className="form-control"
          />

          <DatePicker
          fullWidth
           placeholderText="Select Month and Year"
            selected={selectedDate}
            onChange={handleDateChange2}
            dateFormat="MM/yyyy"
            showMonthYearPicker
            className="form-control"
          />
        </div>
        <button onClick={downloadExcel} className="btn btn-success">
          Download Excel Report
        </button>
        <button onClick={handleAdd} className="btn btn-primary">
          Add Salary
        </button>
      </div>
      <div style={{  overflow: 'auto' }}>
      <table className="table table-striped " >
        <thead>
          <tr>
            <th scope="col">No</th>
            <th scope="col">Name</th>
            <th scope="col">Email</th>
            <th scope="col">User Type</th>
            <th scope="col">Month</th>
            <th scope="col">Year</th>
            <th scope="col">Basic Salary</th>
            <th scope="col">Deductions</th>
            <th scope="col">Bonus (%)</th>
            <th scope="col">Final Salary</th>
            <th scope="col">Action</th>
          </tr>
        </thead>
        <tbody>
          {filteredSalaries.map((item, index) => (
            <tr key={item._id}>
              <th scope="row">{index + 1}</th>
              <td>{item.user.name}</td>
              <td>{item.user.email}</td>
              <td>{item.userType}</td>
              <td>{item.month}</td>
              <td>{item.year}</td>
              <td>{item.basic}</td>
              <td>{item.deductions}</td>
              <td>{item.bonus}</td>
              <td>{item.salary}</td>
              <td style={{display:"flex"}}>
                <button className="btn btn-primary" style={{margin:'1rem'}} onClick={()=>handleEdit(item._id)} >Edit</button>
                <button className="btn btn-danger" style={{margin:'1rem'}} onClick={()=>handleDelete(item._id)} >Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      <Modal
        isOpen={isModalOpen}
        onRequestClose={closeModal}
        contentLabel="Add Salary"
        style={{
          content: {
            width: '50%',
            margin: 'auto'
          }
        }}
      >
        <h2>Add Salary</h2>
        <form onSubmit={handleAddSalary}>
          <div className="form-group">
            <label htmlFor="monthYear">Select Month and Year</label>
            <DatePicker
              id="monthYear"
              className="form-control"
              selected={salaryForm.month.value && salaryForm.year.value ? new Date(salaryForm.year.value, salaryForm.month.value - 1) : null}
              onChange={handleDateChange}
              dateFormat="MM/yyyy"
              showMonthYearPicker
              required
            />
          </div>
          {mode!=="edit" &&    <div className="form-group">
            <label htmlFor="user">Select User</label>
            <select
              id="user"
              className="form-control"
              value={salaryForm.user.value}
              onChange={(e) => handleUserChange(e.target.value)}
              required
              disabled={!salaryForm.month.value || !salaryForm.year.value}
            >
              <option value="">Select User</option>
              {allUsers.map(user => (
                <option key={user._id} value={user._id}>
                  {user.name} ({user.role})
                </option>
              ))}
            </select>
          </div>}
          {mode==="edit" &&    <div className="form-group">
            <label htmlFor="user">Select User</label>
            <select
              id="user"
              className="form-control"
              value={salaryForm.user.value}
              onChange={(e) => handleUserChange(e.target.value)}
              required
              disabled={!salaryForm.month.value || !salaryForm.year.value}
            >
              <option value={salaryForm.user.value}>{salaryForm.name.value}</option>
            
            </select>
          </div>}
          <div className="form-group">
            <label htmlFor="basic">Basic Salary</label>
            <input
              type="number"
              id="basic"
              className="form-control"
              value={salaryForm.basic.value}
              readOnly
              disabled
            />
          </div>
          <div className="form-group">
            <label htmlFor="bonus">Bonus (%)</label>
            <input
              type="number"
              id="bonus"
              className="form-control"
              value={salaryForm.bonus.value}
              onChange={(e) => handleInputChange('bonus', e.target.value)}
              min="0"
              max="100"
            />
          </div>
          <div className="form-group">
            <label htmlFor="deductions">Deductions EPF(%)</label>
            <input
              type="number"
              id="deductions"
              className="form-control"
              value={salaryForm.deductions.value}
              readOnly
              disabled
            />
          </div>
          <div className="form-group">
            <label htmlFor="salary">Final Salary</label>
            <input
              type="number"
              id="salary"
              className="form-control"
              value={salaryForm.salary.value}
              readOnly
              disabled
            />
          </div>
         {mode==="add" && <button type="submit" className="btn btn-primary">
            Add Salary
          </button> }
          {mode==="edit" && <button type="submit" className="btn btn-primary">
            Edit Salary
          </button> }
          <button type="button" className="btn btn-secondary" onClick={closeModal}>
            Cancel
          </button>
        </form>
      </Modal>
    </div>
  );
}

export default Salary;
