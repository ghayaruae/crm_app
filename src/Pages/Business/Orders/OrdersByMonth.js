
import { useContext, useEffect, useState } from 'react'
import PageTitle from '../../../Components/PageTitle'
import { ConfigContext } from '../../../Context/ConfigContext'
import axios from 'axios'
import Flatpicker from "react-flatpickr"
import monthSelectPlugin from "flatpickr/dist/plugins/monthSelect"
import { TableRows, NoRecords } from '../../../Components/Shimmer'
import { Link } from 'react-router-dom'
import { GlobalLimitChanger } from '../../../Components/InputElements'
import "flatpickr/dist/plugins/monthSelect/style.css";

const OrdersByMonth = () => {

    const {
        primaryColor,
        apiHeaderJson,
        apiURL,
        business_salesman_id
    } = useContext(ConfigContext)

    const headers = apiHeaderJson

    const [data, setData] = useState([])
    const [months, setMonths] = useState([])

    const [monthFrom, setMonthFrom] = useState(null)
    const [monthTo, setMonthTo] = useState(null)

    const [businessName, setBusinessName] = useState('')

    const [next, setNext] = useState(false)
    const [prev, setPrev] = useState(false)

    const [page, setPage] = useState(1)
    const [limit, setLimit] = useState(10)

    const [totalRecords, setTotalRecords] = useState(0)
    const [totalPages, setTotalPages] = useState(0)

    const [loading, setLoading] = useState(false)
    const [hasSearched, setHasSearched] = useState(false)
    const [filterVersion, setFilterVersion] = useState(0)

    const monthPickerOptions = {
        dateFormat: "Y-m",
        altInput: true,
        altFormat: "F Y",
        allowInput: false,
        plugins: [
            new monthSelectPlugin({
                shorthand: false,
                dateFormat: "Y-m",
                altFormat: "F Y"
            })
        ]
    }

    const getData = async () => {
        try {
            setLoading(true)

            const fromDate = monthFrom
            const toDate = monthTo

            if (!fromDate || !toDate) return

            const response = await axios.get(
                `${apiURL}Business/GetOrdersByMonth`,
                {
                    params: {
                        business_salesman_id,

                        month_from: fromDate.getMonth() + 1,
                        month_to: toDate.getMonth() + 1,

                        year: fromDate.getFullYear(),

                        business_name: businessName,

                        page,
                        limit
                    },
                    headers
                }
            )

            const {
                success,
                data,
                months,
                page: currentPage,
                next,
                prev,
                total_pages,
                total_records
            } = response.data

            if (success) {
                setData(data || [])
                setMonths(months || [])

                setPage(currentPage)
                setNext(next)
                setPrev(prev)

                setTotalPages(total_pages)
                setTotalRecords(total_records)
            }

        } catch (error) {
            console.error('Error getting monthly orders:', error)

            setData([])
            setMonths([])
        } finally {
            setLoading(false)
        }
    }

    // ==============================
    // Filter Button
    // ==============================
    const handleSearch = () => {

        if (!business_salesman_id) {
            alert("Business salesman ID not found")
            return
        }

        if (!monthFrom || !monthTo) {
            alert("Please select both From Month and To Month")
            return
        }

        if (monthFrom.getFullYear() !== monthTo.getFullYear()) {
            alert("Please select months from the same year")
            return
        }

        if (monthFrom.getMonth() > monthTo.getMonth()) {
            alert("From Month cannot be greater than To Month")
            return
        }

        setPage(1)
        setHasSearched(true)
        setFilterVersion(prev => prev + 1)
    }

    // ==============================
    // Reset Filters
    // ==============================
    const handleClear = () => {

        setMonthFrom(null)
        setMonthTo(null)
        setBusinessName('')

        setData([])
        setMonths([])

        setPage(1)
        setTotalRecords(0)
        setTotalPages(0)

        setNext(false)
        setPrev(false)

        setHasSearched(false)
    }

    // ==============================
    // Pagination
    // ==============================
    const handlePrev = () => {
        if (prev) {
            setPage(prevPage => prevPage - 1)
        }
    }

    const handleNext = () => {
        if (next) {
            setPage(prevPage => prevPage + 1)
        }
    }

    const handleChange = (e) => {
        setPage(parseInt(e.target.value, 10))
    }

    // ==============================
    // API Call on Filter / Pagination
    // ==============================
    useEffect(() => {
        if (hasSearched) {
            getData()
        }
    }, [page, limit, filterVersion, hasSearched])

    // ==============================
    // Table Column Count
    // ==============================
    const totalColumns = 4 + months.length

    return (
        <div className="main-content">
            <div className="page-content">
                <div className="container-fluid">

                    <PageTitle
                        title="Monthly Business Orders"
                        primary="Orders"
                    />

                    <div className="row">
                        <div className="col-md-12">

                            <div className="card">

                                <div
                                    className="card-header"
                                    style={{ backgroundColor: primaryColor }}
                                >
                                    <div className="row align-items-center">
                                        <div className="col-md-6">
                                            <h4 className="text-white mb-0">
                                                Monthly Business Orders
                                            </h4>
                                        </div>
                                    </div>
                                </div>

                                <div className="card-body">

                                    {/* ==============================
                                        FILTER SECTION
                                    ============================== */}
                                    <div className="row g-3 align-items-end mb-4">

                                        <div className="col-md-3">
                                            <label className="form-label">
                                                From Month
                                            </label>

                                            <Flatpicker
                                                className="form-control"
                                                placeholder="Select From Month"
                                                options={monthPickerOptions}
                                                value={monthFrom || ""}
                                                onChange={(dates) => {
                                                    setMonthFrom(dates[0] || null)
                                                }}
                                            />
                                        </div>

                                        <div className="col-md-3">
                                            <label className="form-label">
                                                To Month
                                            </label>

                                            <Flatpicker
                                                className="form-control"
                                                placeholder="Select To Month"
                                                options={monthPickerOptions}
                                                value={monthTo || ""}
                                                onChange={(dates) => {
                                                    setMonthTo(dates[0] || null)
                                                }}
                                            />
                                        </div>

                                        <div className="col-md-3 d-flex gap-2">

                                            <button
                                                type="button"
                                                className="btn btn-danger btn-label"
                                                onClick={handleSearch}
                                            >
                                                Filter
                                                <i className="ri-filter-line label-icon align-middle fs-16 ms-2"></i>
                                            </button>

                                            <button
                                                type="button"
                                                className="btn btn-light"
                                                onClick={handleClear}
                                                disabled={!hasSearched && !monthFrom && !monthTo}
                                            >
                                                Reset
                                            </button>

                                        </div>

                                    </div>

                                    {/* ==============================
                                        SELECTED MONTH INFO
                                    ============================== */}
                                    {hasSearched && (
                                        <div className="d-flex justify-content-between align-items-center mb-3">

                                            <div>
                                                <h5 className="mb-0">
                                                    Business Orders Report
                                                </h5>

                                                <small className="text-muted">
                                                    {monthFrom?.toLocaleString('en-US', {
                                                        month: 'long',
                                                        year: 'numeric'
                                                    })} - {monthTo?.toLocaleString('en-US', {
                                                        month: 'long',
                                                        year: 'numeric'
                                                    })}
                                                </small>
                                            </div>

                                            <div className="text-end">
                                                <span className="badge bg-warning text-dark fs-6">
                                                    Total Businesses: {totalRecords}
                                                </span>
                                            </div>

                                        </div>
                                    )}

                                    {/* ==============================
                                        MONTHLY BUSINESS TABLE
                                    ============================== */}
                                    {hasSearched && (
                                        <div className="table-card table-responsive">

                                            <table className="table table-bordered table-striped table-nowrap table-hover mb-0">

                                                {loading ? (
                                                    <TableRows
                                                        rows="10"
                                                        colspan={30}
                                                    />
                                                ) : (
                                                    <>

                                                        <thead className="table-light text-center">

                                                            <tr>
                                                                <th width="5%">Business ID</th>
                                                                <th width="20%">Business Name</th>
                                                                <th>Contact Person</th>
                                                                <th>City</th>
                                                                <th>Contact Number</th>
                                                                <th>Account Email</th>
                                                                <th>Account Type</th>
                                                                <th>Sales person</th>
                                                                <th>Account Cars</th>

                                                                {months.map((month, index) => (
                                                                    <th key={index} className="text-center">
                                                                        {month}
                                                                    </th>
                                                                ))}

                                                                <th
                                                                    className="text-center"
                                                                >
                                                                    Total Orders
                                                                </th>
                                                            </tr>

                                                        </thead>

                                                        <tbody>

                                                            {data.length > 0 ? (

                                                                data.map((row) => (

                                                                    <tr
                                                                        key={row.business_id}
                                                                        className="text-center"
                                                                    >

                                                                        <td>
                                                                            <Link
                                                                                style={{
                                                                                    color: primaryColor,
                                                                                    fontWeight: "bold"
                                                                                }}
                                                                                to={`/CustomerDashboard/${row.business_id}`}
                                                                            >
                                                                                {row.business_id}
                                                                            </Link>
                                                                        </td>

                                                                        <td className="text-start">
                                                                            <Link
                                                                                style={{
                                                                                    color: primaryColor,
                                                                                    fontWeight: "bold"
                                                                                }}
                                                                                to={`/CustomerDashboard/${row.business_id}`}
                                                                            >
                                                                                {row.business_name}
                                                                            </Link>
                                                                        </td>
                                                                        <td>
                                                                            {row.business_contact_person || "-"}
                                                                        </td>
                                                                        <td>
                                                                            {row.business_city || "-"}
                                                                        </td>
                                                                        <td>
                                                                            {row.business_contact_number || "-"}
                                                                        </td>
                                                                        <td>
                                                                            {row.business_email || "-"}
                                                                        </td>
                                                                        <td>
                                                                            {row.business_type === 0 ? "Shop" : "Garage" || "-"}
                                                                        </td>

                                                                        <td>
                                                                            {row.business_salesmen_name || "-"}
                                                                        </td>
                                                                        <td
                                                                            style={{
                                                                                maxWidth: "150px",
                                                                                overflow: "hidden",
                                                                                textOverflow: "ellipsis",
                                                                                whiteSpace: "nowrap"
                                                                            }}
                                                                            title={row.business_brand_region || "-"}
                                                                        >
                                                                            {row.business_brand_region || "-"}
                                                                        </td>

                                                                        {months.map((month, index) => {

                                                                            const count =
                                                                                Number(row.monthly_orders?.[month]) || 0

                                                                            return (
                                                                                <td
                                                                                    key={index}
                                                                                    className="text-center"
                                                                                >
                                                                                    {count}
                                                                                </td>
                                                                            )
                                                                        })}

                                                                        <td
                                                                            className="text-center fw-bold"
                                                                        >
                                                                            {row.total_orders || 0}
                                                                        </td>

                                                                    </tr>

                                                                ))

                                                            ) : (

                                                                <tr>
                                                                    <td colSpan={30}>
                                                                        <NoRecords />
                                                                    </td>
                                                                </tr>

                                                            )}

                                                        </tbody>

                                                        {/* ==============================
                                                            PAGINATION FOOTER
                                                        ============================== */}
                                                        <tfoot className="table-light">

                                                            <tr>
                                                                <th colSpan={30}>

                                                                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">

                                                                        <button
                                                                            disabled={!prev || loading}
                                                                            type="button"
                                                                            onClick={handlePrev}
                                                                            className="btn btn-warning btn-label"
                                                                        >
                                                                            <i className="ri-arrow-left-line label-icon align-middle fs-16 me-2" />
                                                                            Previous
                                                                        </button>

                                                                        <div>
                                                                            <small>
                                                                                Total Records: {totalRecords}
                                                                                {" | "}
                                                                                Total Pages: {totalPages}
                                                                                {" | "}
                                                                                Current Page: {page}
                                                                            </small>
                                                                        </div>

                                                                        <div style={{ minWidth: "100px" }}>
                                                                            <select
                                                                                className="form-select"
                                                                                value={page}
                                                                                onChange={handleChange}
                                                                                disabled={totalPages === 0}
                                                                            >
                                                                                {Array.from(
                                                                                    { length: totalPages },
                                                                                    (_, i) => (
                                                                                        <option
                                                                                            key={i + 1}
                                                                                            value={i + 1}
                                                                                        >
                                                                                            {i + 1}
                                                                                        </option>
                                                                                    )
                                                                                )}
                                                                            </select>
                                                                        </div>

                                                                        <div style={{ minWidth: "130px" }}>
                                                                            <GlobalLimitChanger
                                                                                placeholder="Set limit:"
                                                                                name="globalLimit"
                                                                                value={limit}
                                                                                onChange={(value) => {
                                                                                    setLimit(Number(value))
                                                                                    setPage(1)
                                                                                }}
                                                                                showAllValue={totalRecords}
                                                                            />
                                                                        </div>

                                                                        <button
                                                                            disabled={!next || loading}
                                                                            type="button"
                                                                            onClick={handleNext}
                                                                            className="btn btn-primary btn-label"
                                                                        >
                                                                            <i className="ri-arrow-right-line label-icon align-middle fs-16 ms-2" />
                                                                            Next
                                                                        </button>

                                                                    </div>

                                                                </th>
                                                            </tr>

                                                        </tfoot>

                                                    </>
                                                )}

                                            </table>

                                        </div>
                                    )}

                                    {!hasSearched && (
                                        <div className="text-center py-5">
                                            <i className="ri-file-chart-line fs-1 text-muted"></i>
                                            <h5 className="mt-3 text-muted">
                                                Select month range to generate business orders report
                                            </h5>
                                        </div>
                                    )}

                                </div>
                            </div>

                        </div>
                    </div>

                </div>
            </div>
        </div>
    )
}

export default OrdersByMonth
