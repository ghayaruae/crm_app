import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { ConfigContext } from "../../Context/ConfigContext";
import { NoRecords, TableRows } from "../../Components/Shimmer";
import { Link } from "react-router-dom";
import PageTitle from "../../Components/PageTitle";
import { DateFormater } from "../../Components/GlobalFunctions";
import { GlobalLimitChanger } from "../../Components/InputElements";

const ReturnRequests = () => {
    const { apiURL, apiHeaderJson, primaryColor } = useContext(ConfigContext);

    const [rows, setRows] = useState([]);
    const [next, setNext] = useState(false);
    const [prev, setPrev] = useState(false);
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [totalRecords, setTotalRecords] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [ListList, setListList] = useState(true);
    const [isUpdate, setIsUpdate] = useState(false);

    // Filter states
    const [keyword, setKeyword] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");

    // Status options for filter
    const returnStatusOptions = [
        { label: 'All', value: null },
        { label: 'Pending', value: 0 },
        { label: 'Accepted', value: 1 },
        { label: 'Rejected', value: 2 },
        { label: 'Received', value: 3 },
        { label: 'Refunded', value: 4 },
    ];

    // Get status info for display
    const getReturnStatusInfo = (status) => {
        const statusMap = {
            0: { label: 'Pending', color: 'warning' },
            1: { label: 'Accepted', color: 'success' },
            2: { label: 'Received', color: 'info' },
            3: { label: 'Refunded', color: 'primary' },
            4: { label: 'Rejected', color: 'danger' },
            5: { label: 'Picked from customer', color: 'secondary' },
            6: { label: 'Delivered to central hub', color: 'success' },
        };
        return statusMap[status] || { label: 'Unknown', color: 'secondary' };
    };

    const GetList = async () => {
        setListList(true);
        const headers = apiHeaderJson;
        try {
            const response = await axios.get(`${apiURL}Reports/GetCustomerReturnRequests`, {
                params: {
                    keyword: keyword,
                    limit: limit,
                    page: page,
                    from_date: fromDate,
                    to_date: toDate,
                },
                headers,
            });

            const res = response.data;
            if (res && res.success) {
                setRows(Array.isArray(res.data) ? res.data : []);
                setNext(!!res.next);
                setPrev(!!res.prev);
                setPage(res.page || 1);
                setTotalRecords(res.total_records || 0);
                setTotalPages(res.total_pages || 0);
            } else {
                setRows([]);
                setNext(false);
                setPrev(false);
                setTotalPages(0);
                setTotalRecords(0);
            }
        } catch (error) {
            console.error("GetList error", error);
            setRows([]);
            setNext(false);
            setPrev(false);
        } finally {
            setListList(false);
        }
    };

    const handlePrev = () => {
        if (prev && page > 1) {
            setPage((p) => p - 1);
        }
    };

    const handleNext = () => {
        if (next) {
            setPage((p) => p + 1);
        }
    };

    const handleChange = (e) => {
        const v = parseInt(e.target.value, 10);
        if (!Number.isNaN(v)) setPage(v);
    };

    useEffect(() => {
        GetList();
    }, [page, limit, isUpdate]);

    return (
        <div className="main-content">
            <div className="page-content">
                <div className="container-fluid">
                    <PageTitle title="Return Requests" primary="Reports" />
                    <div className="row">
                        <div className="col-md-12">
                            <div className="card shadow-sm" id="contactList">
                                <div className="card-header" style={{ background: primaryColor }}>
                                    <h4 className="card-title text-white mb-0">Customer Return Requests</h4>
                                </div>
                                <div className="card-body p-4 pb-2">
                                    {/* Filters */}
                                    <div className="row mb-3">
                                        <div className="col-md-3">
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="Search by Order No or Item"
                                                value={keyword}
                                                onChange={(e) => setKeyword(e.target.value)}
                                                onKeyDown={(e) => e.key === "Enter" && GetList()}
                                            />
                                        </div>

                                        <div className="col-md-2">
                                            <input
                                                type="date"
                                                className="form-control"
                                                value={fromDate}
                                                onChange={(e) => setFromDate(e.target.value)}
                                            />
                                        </div>

                                        <div className="col-md-2">
                                            <input
                                                type="date"
                                                className="form-control"
                                                value={toDate}
                                                onChange={(e) => setToDate(e.target.value)}
                                            />
                                        </div>

                                        <div className="col-md-3">
                                            <div className='d-flex justify-content-start align-items-center'>
                                                <button
                                                    className='btn btn-dark btn-label right'
                                                    onClick={() => {
                                                        setPage(1);
                                                        setIsUpdate(prev => !prev);
                                                    }}
                                                >
                                                    Filter
                                                    <i className='ri-filter-line label-icon align-middle fs-16 ms-2' />
                                                </button>
                                                <button
                                                    className='btn btn-light ms-2'
                                                    onClick={() => {
                                                        if (keyword || fromDate || toDate) {
                                                            setKeyword("");
                                                            setFromDate('');
                                                            setToDate('');
                                                            setIsUpdate(prev => !prev);
                                                        }
                                                    }}
                                                >
                                                    Reset
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Table */}
                                    <div className="table-responsive">
                                        <table className="table table-bordered table-striped table-nowrap">
                                            <thead className="table-light">
                                                <tr className="text-center">
                                                    <th>Request Date</th>
                                                    <th>Order ID</th>
                                                    <th>Invoice No</th>
                                                    <th className="text-start">Business Name</th>
                                                    <th className="text-start">Request Reason</th>
                                                    <th>Driver</th>
                                                    <th>Status</th>
                                                    <th>Action</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {ListList ? (
                                                    <TableRows rows={limit} colspan={10} />
                                                ) : rows.length > 0 ? (
                                                    rows.map((data, index) => {
                                                        const statusInfo = getReturnStatusInfo(Number(data.business_return_status));
                                                        return (
                                                            <tr key={data.business_return_id} className="text-center">
                                                                <td className="text-dark fw-bold">
                                                                    {DateFormater(data.business_return_requested_datetime)}
                                                                </td>
                                                                <td className="fw-bold">
                                                                    {data?.secret_order_id ?? "-"}
                                                                </td>
                                                                <td className="fw-bold">
                                                                    {data?.invoice_no || "-"}
                                                                </td>
                                                                <td className="fw-bold text-start">
                                                                    {data?.business_name || "-"}
                                                                </td>
                                                                <td className="text-start" style={{ maxWidth: '150px' }}>
                                                                    <span title={data?.business_return_reason} className="d-inline-block text-truncate" style={{ maxWidth: '120px' }}>
                                                                        {data?.business_return_reason || "-"}
                                                                    </span>
                                                                </td>
                                                                <td>{data.delivery_man_name || "-"}</td>
                                                                <td>
                                                                    <span className={`badge bg-${statusInfo.color}`}>
                                                                        {statusInfo.label}
                                                                    </span>
                                                                </td>
                                                                <td width={"10%"}>
                                                                    <Link
                                                                        to={`/Reports/ViewReturnRequest/${data?.business_return_id}`}
                                                                        className="btn btn-primary btn-sm btn-label waves-effect right waves-light"
                                                                    >
                                                                        <i className="ri-eye-line label-icon align-middle fs-16" />
                                                                        View
                                                                    </Link>
                                                                </td>
                                                            </tr>
                                                        );
                                                    })
                                                ) : (
                                                    <tr>
                                                        <td colSpan="10">
                                                            <NoRecords />
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>

                                            <tfoot className='table-light'>
                                                <tr>
                                                    <th colSpan={10}>
                                                        <div className="d-flex justify-content-between">
                                                            <button disabled={!prev && !ListList} type="button" onClick={handlePrev} className={`btn btn-warning btn-label waves-effect waves-light`}>
                                                                <i className="ri-arrow-left-line label-icon align-middle fs-16 me-2" /> Previous
                                                            </button>
                                                            <div className='col-md-4' style={{ display: 'flex', alignItems: 'center' }}>
                                                                <small>Total Records: {totalRecords} | Total Pages: {totalPages} | Current Page: {page}</small>
                                                            </div>
                                                            <div className='col-md-2'>
                                                                <select className="form-select" value={page} onChange={handleChange}>
                                                                    {Array.from({ length: totalPages }, (_, i) => (
                                                                        <option key={i + 1} value={i + 1}>
                                                                            {i + 1}
                                                                        </option>
                                                                    ))}
                                                                </select>
                                                            </div>
                                                            <div className='col-md-2'>
                                                                <GlobalLimitChanger
                                                                    placeholder="Set limit:"
                                                                    name="globalLimit"
                                                                    value={limit}
                                                                    onChange={setLimit}
                                                                    showAllValue={totalRecords}
                                                                />
                                                            </div>
                                                            <button disabled={!next && !ListList} type="button" onClick={handleNext} className={`btn btn-primary btn-label waves-effect right waves-light`}>
                                                                <i className="ri-arrow-right-line label-icon align-middle fs-16 ms-2" /> Next
                                                            </button>
                                                        </div>
                                                    </th>
                                                </tr>
                                            </tfoot>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReturnRequests;