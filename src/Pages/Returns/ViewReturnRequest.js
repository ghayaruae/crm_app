import React, { useContext, useEffect, useState } from 'react';
import PageTitle from '../../Components/PageTitle';
import { ConfigContext } from '../../Context/ConfigContext';
import axios from 'axios';
import { NavLink, useParams } from 'react-router-dom';
import { DateFormater } from '../../Components/GlobalFunctions';
import { SubmitBtn } from '../../Components/InputElements';
import Swal from "sweetalert2";
import { ContentLoader } from '../../Components/Shimmer';
import Select from 'react-select';

/* ================================
   Helper: Group items by return item
================================ */
const groupItemsByReturnId = (rows = []) => {
    const map = {};

    rows.forEach(row => {
        if (!map[row.business_return_item_id]) {
            map[row.business_return_item_id] = {
                business_return_item_id: row.business_return_item_id,
                business_return_item_number: row.business_return_item_number,
                business_return_item_name: row.business_return_item_name,
                business_return_item_brand: row.business_return_item_brand,
                business_return_qty: row.business_return_qty,
                business_return_item_price: row.business_return_item_price,
                business_return_sub_total: row.business_return_sub_total,
                business_return_item_vat_amount: row.business_return_item_vat_amount,
                order_items: row.order_items || [],
                received_items: (row.order_items || []).map(orderItem => ({
                    business_order_item_id: orderItem.business_order_item_id,
                    store_id: orderItem.store_id,
                    store_name: orderItem.store_name,
                    order_qty: Number(orderItem.business_order_qty) || 0,
                    received_qty: 0
                }))
            };
        }
    });

    return Object.values(map);
};

const ViewReturnRequest = () => {

    const { apiURL, apiHeaderJson, primaryColor } = useContext(ConfigContext);
    const { business_return_id } = useParams();
    const order_currency = process.env.REACT_APP_CURRENCY;

    const [returnData, setReturnData] = useState({});
    const [returnItems, setReturnItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [returnImages, setReturnImages] = useState([]);

    const returnImagesPath = order_currency === "AED" ? "https://b2bapi.ghayar.com/public/business/return_items_images/" : "https://ksab2bapi.ghayar.com/public/business/return_items_images/";

    /* ================================
       Fetch return request
    ================================ */
    const getReturnRequestInfo = async () => {
        try {
            setLoading(true);
            const response = await axios.get(
                `${apiURL}Reports/GetCustomerReturnRequestInfo`,
                {
                    params: { business_return_id },
                    headers: apiHeaderJson
                }
            );

            if (response.data.success) {
                const returnData = response.data.data[0] || {};
                setReturnData(returnData);
                setReturnImages(response.data.images || []);

                // Group items
                const groupedItems = groupItemsByReturnId(response.data.rows || []);

                // Check if it's a driver return (business_return_from === 1)
                if (Number(returnData.business_return_from) === 1) {
                    // Auto-set received_qty to order_qty for driver returns
                    groupedItems.forEach(item => {
                        item.received_items.forEach(receivedItem => {
                            receivedItem.received_qty = receivedItem.order_qty;
                        });
                    });
                }

                setReturnItems(groupedItems);
            } else {
                Swal.fire("Not Found", "Return request not found", "error");
            }
        } catch (err) {
            Swal.fire("Error", "Failed to fetch return request", "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (business_return_id) {
            getReturnRequestInfo();
        }
    }, [business_return_id]);

    const getStatusBadgeClass = (status) => {
        switch (status) {
            case 0:
                return { class: "badge bg-warning fs-11", label: "Pending" };
            case 1:
                return { class: "badge bg-success fs-11", label: "Accepted" };
            case 2:
                return { class: "badge bg-info fs-11", label: "Received" };
            case 3:
                return { class: "badge bg-danger fs-11", label: "Refund" };
            case 4:
                return { class: "badge bg-info fs-11", label: "Rejected" };
            case 5:
                return { class: "badge bg-secondary fs-11", label: "Picked from customer" };
            case 6:
                return { class: "badge bg-success fs-11", label: "Delivered to central hub" };
            default:
                return { class: "badge bg-secondary fs-11", label: "Unknown" };
        }
    };

    // Determine return type
    const isDriverReturn = Number(returnData.business_return_from) === 1;

    return (
        <div className="main-content">
            <div className="page-content">
                <div className="container-fluid">
                    <PageTitle title="Customer Return Details" primary="Home" />

                    <div className="row">
                        <div className="col-md-12">
                            <div className="card">
                                <div className="card-header d-flex justify-content-between align-items-center" style={{ background: primaryColor }}>
                                    <h4 className="card-title text-white mb-0">Return Request #{returnData.business_return_id}</h4>
                                    <span className={getStatusBadgeClass(returnData.business_return_status).class}>
                                        {getStatusBadgeClass(returnData.business_return_status).label}
                                    </span>
                                </div>
                                <div className="card-body">
                                    {/* Customer Information */}
                                    <div className="row mb-4">
                                        <div className="col-md-12">
                                            <h5 className="mb-3 text-primary">Customer Information</h5>
                                            <div className="row">
                                                <div className="col-md-3 mb-2">
                                                    <strong>Business Name:</strong><br />
                                                    {returnData.business_name || 'N/A'}
                                                </div>
                                                <div className="col-md-3 mb-2">
                                                    <strong>Contact Person:</strong><br />
                                                    {returnData.business_contact_person || 'N/A'}
                                                </div>
                                                <div className="col-md-3 mb-2">
                                                    <strong>Phone:</strong><br />
                                                    {returnData.business_contact_number || 'N/A'}
                                                </div>
                                                <div className="col-md-3 mb-2">
                                                    <strong>Email:</strong><br />
                                                    {returnData.business_email || 'N/A'}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Order Information */}
                                    <div className="row mb-4">
                                        <div className="col-md-12">
                                            <h5 className="mb-3 text-primary">Order Information</h5>
                                            <div className="row">
                                                <div className="col-md-3 mb-2">
                                                    <strong>Order ID:</strong><br />
                                                    {returnData.secret_order_id || 'N/A'}
                                                </div>
                                                <div className="col-md-3 mb-2">
                                                    <strong>Order Date:</strong><br />
                                                    {DateFormater(returnData.business_order_date) || 'N/A'}
                                                </div>
                                                <div className="col-md-3 mb-2">
                                                    <strong>Payment Method:</strong><br />
                                                    {returnData.business_order_payment_method?.toUpperCase() || 'N/A'}
                                                </div>
                                                <div className="col-md-3 mb-2">
                                                    <strong>Total Amount:</strong><br />
                                                    {returnData.business_order_grand_total || '0.00'} {order_currency}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Return Information */}
                                    <div className="row mb-4">
                                        <div className="col-md-12">
                                            <h5 className="mb-3 text-primary">Return Details</h5>
                                            <div className="row">
                                                <div className="col-md-3 mb-2">
                                                    <strong>Return Requested:</strong><br />
                                                    {DateFormater(returnData.business_return_requested_datetime) || 'N/A'}
                                                </div>
                                                <div className="col-md-3 mb-2">
                                                    <strong>Refund Amount:</strong><br />
                                                    <span className="text-danger fw-bold">
                                                        {returnData.business_return_total_refund_amount || '0.00'} {order_currency}
                                                    </span>
                                                </div>
                                                <div className="col-md-3 mb-2">
                                                    <strong>Return Reason:</strong><br />
                                                    {returnData.business_return_reason || 'No reason provided'}
                                                </div>

                                                <div className="col-md-3 mb-2">
                                                    <strong>Return From:</strong><br />
                                                    {isDriverReturn ? 'Driver Return' : 'Customer Return'}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ================================
                       Return Items with Store/Order Item Selection
                    ================================ */}
                    <div className="card">
                        <div
                            className="card-header text-white d-flex justify-content-between align-items-center"
                            style={{ background: primaryColor }}
                        >
                            <span>Return Items</span>
                        </div>

                        <div className="card-body">
                            <div className="table-responsive">
                                <table className="table table-bordered">
                                    <thead className="table-light">
                                        <tr>
                                            <th>Part No</th>
                                            <th>Item</th>
                                            <th>Brand</th>
                                            <th className="text-center">Return Qty</th>
                                            <th className="text-end">Price</th>
                                            <th className="text-end">Vat</th>
                                            <th className="text-end">Total</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {returnItems.map((item, itemIndex) => (
                                            <React.Fragment key={item.business_return_item_id}>
                                                <tr className="">
                                                    <td>{item.business_return_item_number}</td>
                                                    <td>
                                                        {item.business_return_item_name}
                                                    </td>
                                                    <td>{item.business_return_item_brand}</td>
                                                    <td className="text-center">{item.business_return_qty}</td>
                                                    <td className="text-end">{item.business_return_item_price} {order_currency}</td>
                                                    <td className="text-end">{item.business_return_item_vat_amount} {order_currency}</td>
                                                    <td className="text-end fw-bold">{item.business_return_sub_total} {order_currency}</td>
                                                </tr>
                                            </React.Fragment>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* ================================
    Return Item Images
================================ */}
                    <div className="card mb-4">
                        <div
                            className="card-header d-flex justify-content-between align-items-center"
                            style={{ background: primaryColor }}
                        >
                            <h5 className="card-title text-white mb-0">
                                <i className="ri-image-line me-2"></i>
                                Return Item Images
                            </h5>

                            <span className="badge bg-light text-dark">
                                {returnImages.length} Images
                            </span>
                        </div>

                        <div className="card-body">
                            {returnImages.length > 0 ? (
                                <div className="row g-3">
                                    {returnImages.map((img, index) => (
                                        <div
                                            className="col-xl-3 col-lg-4 col-md-6"
                                            key={img.business_return_item_image_id || index}
                                        >
                                            <div
                                                className="border rounded-3 h-100 overflow-hidden"
                                                style={{ background: "#fff" }}
                                            >
                                                {/* Image */}
                                                <div
                                                    className="position-relative bg-light d-flex align-items-center justify-content-center"
                                                    style={{ height: "190px" }}
                                                >
                                                    <img
                                                        src={`${returnImagesPath}${img.business_return_item_image_logo}`}
                                                        alt={`Return Image ${index + 1}`}
                                                        className="img-fluid"
                                                        style={{
                                                            maxWidth: "100%",
                                                            maxHeight: "190px",
                                                            objectFit: "contain",
                                                            cursor: "pointer"
                                                        }}
                                                        onClick={() =>
                                                            window.open(
                                                                `${returnImagesPath}${img.business_return_item_image_logo}`,
                                                                "_blank"
                                                            )
                                                        }
                                                        onError={(e) => {
                                                            e.target.style.display = "none";
                                                        }}
                                                    />
                                                </div>

                                                {/* Image Information */}
                                                <div className="p-3">
                                                    <div className="mb-2">
                                                        <small className="text-muted d-block">
                                                            Reason Type
                                                        </small>
                                                        <span className="badge bg-warning-subtle text-warning">
                                                            {img.business_return_item_image_reason_type || "N/A"}
                                                        </span>
                                                    </div>

                                                    <div className="mb-2">
                                                        <small className="text-muted d-block">
                                                            Reason
                                                        </small>
                                                        <div className="fw-medium">
                                                            {img.business_return_item_image_reason || "N/A"}
                                                        </div>
                                                    </div>

                                                    <div>
                                                        <small className="text-muted d-block">
                                                            Uploaded On
                                                        </small>
                                                        <small className="text-dark">
                                                            {img.created_date
                                                                ? DateFormater(img.created_date)
                                                                : "N/A"}
                                                        </small>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-4 text-muted">
                                    <i
                                        className="ri-image-line d-block mb-2"
                                        style={{ fontSize: "35px" }}
                                    ></i>
                                    No return images available
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ViewReturnRequest;