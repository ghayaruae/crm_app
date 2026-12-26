
import React, { useContext, useEffect, useState } from "react";
import PageTitle from "../../Components/PageTitle";
import { ConfigContext } from "../../Context/ConfigContext";
import axios from "axios";
import { NavLink, useParams } from "react-router-dom";
import { DateFormater } from "../../Components/GlobalFunctions";
import Swal from "sweetalert2";

const ViewCancelRequest = () => {
    const { apiURL, apiHeaderJson, primaryColor } = useContext(ConfigContext);
    const { business_order_cancel_id } = useParams();

    const order_currency = process.env.REACT_APP_CURRENCY;

    const [cancelData, setCancelData] = useState({});
    const [cancelItems, setCancelItems] = useState([]);
    const [loading, setLoading] = useState(false);

    // Item image placeholder
    const placeholderImage =
        "https://api.carz7.com/public/placeholder_category.jpeg";

    // Fetch cancellation request information
    const getCancelRequestInfo = async () => {
        try {
            setLoading(true);

            const response = await axios.get(
                `${apiURL}Reports/GetOrdersCancelRequestInfo`,
                {
                    params: { business_order_cancel_id },
                    headers: apiHeaderJson
                }
            );

            if (response.data.success) {
                setCancelData(response.data.data?.[0] || {});
                setCancelItems(response.data.rows || []);
            } else {
                Swal.fire(
                    "Not Found",
                    "Cancel request not found",
                    "error"
                );
            }
        } catch (err) {
            Swal.fire(
                "Error",
                "Failed to fetch cancellation request",
                "error"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (business_order_cancel_id) {
            getCancelRequestInfo();
        }
    }, [business_order_cancel_id]);

    // Cancellation status
    const getStatusBadge = (status) => {
        switch (Number(status)) {
            case 0:
                return {
                    class: "badge bg-warning fs-11",
                    label: "Pending"
                };
            case 1:
                return {
                    class: "badge bg-success fs-11",
                    label: "Approved"
                };
            case 2:
                return {
                    class: "badge bg-danger fs-11",
                    label: "Rejected"
                };
            default:
                return {
                    class: "badge bg-secondary fs-11",
                    label: "Unknown"
                };
        }
    };

    const status = getStatusBadge(cancelData.business_order_cancel_status);

    const totalQty = cancelItems.reduce(
        (sum, item) =>
            sum + (Number(item.business_order_cancel_item_qty) || 0),
        0
    );

    return (
        <div className="main-content">

            <div className="page-content">
                <div className="container-fluid">

                    <PageTitle
                        title="Cancel Request Details"
                        primary="Home"
                    />

                    {/* Cancellation Information */}
                    <div className="card">
                        <div
                            className="card-header d-flex justify-content-between align-items-center"
                            style={{ background: primaryColor }}
                        >
                            <h4 className="card-title text-white mb-0">
                                Cancel Request #{cancelData.business_order_cancel_id || ""}
                            </h4>

                            <span className={status.class}>
                                {status.label}
                            </span>
                        </div>

                        <div className="card-body">

                            {/* Order Information */}
                            <div className="row mb-4">
                                <div className="col-md-12">
                                    <h5 className="mb-3 text-primary">
                                        Order Information
                                    </h5>

                                    <div className="row">
                                        <div className="col-md-3 mb-3">
                                            <strong>Order ID:</strong>
                                            <br />
                                            {cancelData.secret_order_id || "N/A"}
                                        </div>

                                        <div className="col-md-3 mb-3">
                                            <strong>Request Date:</strong>
                                            <br />
                                            {cancelData.business_order_cancel_request_date
                                                ? DateFormater(
                                                    cancelData.business_order_cancel_request_date
                                                )
                                                : "N/A"}
                                        </div>

                                        <div className="col-md-3 mb-3">
                                            <strong>Request From:</strong>
                                            <br />
                                            {Number(cancelData.business_order_cancel_from) === 0
                                                ? "Customer"
                                                : "Admin / Other"}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <hr />

                            {/* Cancellation Details */}
                            <div className="row mb-4">
                                <div className="col-md-12">
                                    <h5 className="mb-3 text-primary">
                                        Cancellation Details
                                    </h5>

                                    <div className="row">
                                        <div className="col-md-2 mb-3">
                                            <strong>Cancel Amount:</strong>
                                            <br />
                                            <span className="text-danger fw-bold">
                                                {cancelData.business_order_cancel_amount || "0.00"} {order_currency}
                                            </span>
                                        </div>

                                        <div className="col-md-2 mb-3">
                                            <strong>VAT Amount:</strong>
                                            <br />
                                            {cancelData.business_order_cencel_vat_amount || "0.00"} {order_currency}
                                        </div>

                                        <div className="col-md-2 mb-3">
                                            <strong>Region:</strong>
                                            <br />
                                            {cancelData.business_order_cancel_region || "N/A"}
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <strong>Cancellation Remark:</strong>
                                            <div className="text-muted mt-1">
                                                {cancelData.cancel_remark || "No remark provided"}
                                            </div>
                                        </div>
                                    </div>

                                </div>
                            </div>

                            <hr />

                        </div>
                    </div>

                    {/* Cancelled Items */}
                    <div className="card">
                        <div
                            className="card-header text-white d-flex justify-content-between align-items-center"
                            style={{ background: primaryColor }}
                        >
                            <h5 className="card-title text-white mb-0">
                                Cancelled Items
                            </h5>

                            <span className="badge bg-light text-dark">
                                {cancelItems.length} Items
                            </span>
                        </div>

                        <div className="card-body">
                            <div className="table-responsive">
                                <table className="table table-bordered table-hover align-middle">
                                    <thead className="table-light">
                                        <tr>
                                            <th style={{ width: "90px" }}>Image</th>
                                            <th>Part No</th>
                                            <th>Item</th>
                                            <th>Brand</th>
                                            <th className="text-center">Qty</th>
                                            <th className="text-end">Price</th>
                                            <th className="text-end">VAT</th>
                                            <th className="text-end">Subtotal</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {cancelItems.length > 0 ? (
                                            cancelItems.map((item) => (
                                                <tr key={item.business_order_cancel_item_id}>

                                                    <td>
                                                        <img
                                                            src={
                                                                item.business_order_item_picture_url ||
                                                                placeholderImage
                                                            }
                                                            alt="Item"
                                                            className="img-fluid d-block"
                                                            style={{
                                                                width: "65px",
                                                                height: "65px",
                                                                objectFit: "contain"
                                                            }}
                                                            onError={(e) => {
                                                                e.target.onerror = null;
                                                                e.target.src = placeholderImage;
                                                            }}
                                                        />
                                                    </td>

                                                    <td className="fw-semibold">
                                                        {item.business_order_cancel_item_number || "N/A"}
                                                    </td>

                                                    <td>
                                                        {item.business_order_cancel_item_name || "N/A"}
                                                    </td>

                                                    <td>
                                                        {item.business_order_cancel_item_brand_name || "N/A"}
                                                    </td>

                                                    <td className="text-center">
                                                        <span className="badge bg-info">
                                                            {item.business_order_cancel_item_qty || 0}
                                                        </span>
                                                    </td>

                                                    <td className="text-end">
                                                        {item.business_order_cancel_item_price || "0.00"} {order_currency}
                                                    </td>

                                                    <td className="text-end">
                                                        {item.business_order_cancel_item_vat_amount || "0.00"} {order_currency}
                                                    </td>

                                                    <td className="text-end fw-bold">
                                                        {item.business_order_cancel_item_sub_total || "0.00"} {order_currency}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="8" className="text-center text-muted py-4">
                                                    No cancelled items found
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>

                                    {cancelItems.length > 0 && (
                                        <tfoot className="table-light">
                                            <tr>
                                                <td colSpan="4" className="text-end fw-bold">
                                                    Total
                                                </td>

                                                <td className="text-center fw-bold">
                                                    {totalQty}
                                                </td>

                                                <td colSpan="2" className="text-end fw-bold">
                                                    Cancel Amount:
                                                </td>

                                                <td className="text-end fw-bold text-danger">
                                                    {cancelData.business_order_cancel_amount || "0.00"} {order_currency}
                                                </td>
                                            </tr>
                                        </tfoot>
                                    )}
                                </table>
                            </div>

                            {/* Footer Actions */}
                            <div className="d-flex justify-content-end mt-3">
                                <NavLink to="/Reports/CancelRequestList">
                                    <button
                                        type="button"
                                        className="btn btn-light"
                                    >
                                        <i className="ri-arrow-left-line me-1"></i>
                                        Back to Cancel Requests
                                    </button>
                                </NavLink>
                            </div>

                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default ViewCancelRequest;
