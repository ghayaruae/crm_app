import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { ConfigContext } from "../../Context/ConfigContext";
import { NoRecords, TableRows } from "../../Components/Shimmer";
import { Link } from "react-router-dom";
import PageTitle from "../../Components/PageTitle";
import { DateFormater } from "../../Components/GlobalFunctions";
import { GlobalLimitChanger } from "../../Components/InputElements";

const CancelRequests = () => {
    const { apiURL, apiHeaderJson, primaryColor } = useContext(ConfigContext);

    const [rows, setRows] = useState([]);
    const [next, setNext] = useState(false);
    const [prev, setPrev] = useState(false);
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [totalRecords, setTotalRecords] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const [loadingList, setLoadingList] = useState(true);
    const [isUpdate, setIsUpdate] = useState(false);

    // Filter states
    const [keyword, setKeyword] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");

    // Cancel status info for display
    const getCancelStatusInfo = (status) => {
        const statusMap = {
            0: { label: 'Pending', color: 'warning' },
            1: { label: 'Approved', color: 'success' },
            2: { label: 'Rejected', color: 'danger' },
        };
        return statusMap[status] || { label: 'Unknown', color: 'secondary' };
    };

    const GetList = async () => {
        setLoadingList(true);
        const headers = apiHeaderJson;
        try {
            const response = await axios.get(`${apiURL}Reports/GetOrdersCancelRequest`, {
                params: {
                    keyword: keyword,
                    limit: limit,
                    page: page,
                    from_date: fromDate,
                    to_date: toDate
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
            setLoadingList(false);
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
                    <PageTitle title="All Cancel Requests" primary="Reports" />
                    <div className="row">
                        <div className="col-md-12">
                            <div className="card shadow-sm" id="contactList">
                                <div className="card-header text-center" style={{ background: primaryColor }}>
                                    <h4 className="card-title text-white mb-0">All Cancel Requests</h4>
                                </div>
                                <div className="card-body p-4 pb-2">
                                    {/* Filters */}
                                    <div className="row mb-3">
                                        <div className="col-md-3">
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="Search by Order No"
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
                                        <table className="table table-bordered table-striped">
                                            <thead className="table-light">
                                                <tr className="text-center">
                                                    <th>Request Date</th>
                                                    <th>Order ID</th>
                                                    <th className="text-start">Business Name</th>
                                                    <th>Cancel Amount</th>
                                                    <th>VAT Amount</th>
                                                    <th>Remark</th>
                                                    <th>Status</th>
                                                    <th>Action</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {loadingList ? (
                                                    <TableRows rows={limit} colspan={8} />
                                                ) : rows.length > 0 ? (
                                                    rows.map((data) => {
                                                        const statusInfo = getCancelStatusInfo(Number(data.business_order_cancel_status));
                                                        return (
                                                            <tr key={data.business_order_cancel_id} className="text-center">
                                                                <td className="text-dark fw-bold">
                                                                    {DateFormater(data.business_order_cancel_request_date)}
                                                                </td>
                                                                <td className="fw-bold">
                                                                    <Link to={`/B2B/OrderSummery/${data?.business_order_id}/${data?.business_id}`} className="blueClr">
                                                                        {data?.secret_order_id ?? "-"}
                                                                    </Link>
                                                                </td>
                                                                <td className="fw-bold text-start">
                                                                    {data?.business_name || "-"}
                                                                </td>
                                                                <td className="fw-bold">
                                                                    {data?.business_order_cancel_amount ?? "-"}
                                                                </td>
                                                                <td className="fw-bold">
                                                                    {data?.business_order_cencel_vat_amount ?? "-"}
                                                                </td>
                                                                <td className="text-start" style={{ maxWidth: '150px' }}>
                                                                    <span title={data?.business_order_cancel_remark} className="d-inline-block text-truncate" style={{ maxWidth: '120px' }}>
                                                                        {data?.business_order_cancel_remark || "-"}
                                                                    </span>
                                                                </td>
                                                                <td>
                                                                    <span className={`badge bg-${statusInfo.color}`}>
                                                                        {statusInfo.label}
                                                                    </span>
                                                                </td>
                                                                <td width={"20%"}>
                                                                    <div className="d-flex gap-2 justify-content-center">
                                                                        <Link
                                                                            to={`/Reports/ViewCancelRequest/${data?.business_order_cancel_id}`}
                                                                            className="btn btn-primary btn-sm btn-label waves-effect right waves-light"
                                                                        >
                                                                            <i className="ri-eye-line label-icon align-middle fs-16" />
                                                                            View
                                                                        </Link>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        );
                                                    })
                                                ) : (
                                                    <tr>
                                                        <td colSpan="8">
                                                            <NoRecords />
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>

                                            <tfoot className='table-light'>
                                                <tr>
                                                    <th colSpan={10}>
                                                        <div className="d-flex justify-content-between">
                                                            <button disabled={!prev && !loadingList} type="button" onClick={handlePrev} className={`btn btn-warning btn-label waves-effect waves-light`}>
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
                                                            <button disabled={!next && !loadingList} type="button" onClick={handleNext} className={`btn btn-primary btn-label waves-effect right waves-light`}>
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

export default CancelRequests;