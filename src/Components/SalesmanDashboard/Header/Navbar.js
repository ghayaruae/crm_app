import React, { useContext, useEffect, useState } from 'react'
import axios from 'axios';
import { ConfigContext } from '../../../Context/ConfigContext';
import { Link } from 'react-router-dom';

const Navbar = () => {

    const { apiURL, apiHeaderJson, permissions, dash_business_salesman_id, setBusinessSalesmanId } = useContext(ConfigContext);
    const headers = apiHeaderJson

    const [loading, setLoading] = useState(true);
    const [data, setData] = useState({})

    // ---- Change Salesman state ----
    const [selectedSalesmanId, setSelectedSalesmanId] = useState(dash_business_salesman_id)
    const [salesmanOptions, setSalesmanOptions] = useState([])
    const [showModal, setShowModal] = useState(false)
    const [listLoading, setListLoading] = useState(false)

    // Permission check for "Change Salesman"
    const canChangeSalesman = permissions?.some(
        item => item.salesman_description === "/"
    )

    const getSalesmanData = async (salesmanId) => {
        if (!salesmanId) return
        try {
            setLoading(true)
            const response = await axios.get(`${apiURL}Dashboard/GetDashboardData`, {
                headers,
                params: { business_salesman_id: salesmanId }
            })
            const { success, salesman_info } = response.data

            if (success) {
                setData(salesman_info)
            }
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    const getSalesmanList = async () => {
        try {
            setListLoading(true)
            const response = await axios.get(`${apiURL}Masters/GetSalesmanList`, { headers })
            const { success, data } = response.data

            if (success) {
                const options = data.map((item) => ({
                    value: item.business_salesman_id,
                    label: item.business_salesmen_name
                }));
                setSalesmanOptions(options)
            }
        } catch (error) {
            console.error(error)
        } finally {
            setListLoading(false)
        }
    }

    // Re-fetch whenever the dashboard salesman changes
    useEffect(() => {
        setSelectedSalesmanId(dash_business_salesman_id)
        getSalesmanData(dash_business_salesman_id)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dash_business_salesman_id])

    const openModal = () => {
        setSelectedSalesmanId(dash_business_salesman_id)
        setShowModal(true)
        if (salesmanOptions.length === 0) {
            getSalesmanList()
        }
    }

    const handleConfirmChange = () => {
        setShowModal(false)
        // setBusinessSalesmanId triggers the effect above -> single fetch
        if (selectedSalesmanId && selectedSalesmanId !== dash_business_salesman_id) {
            setBusinessSalesmanId(selectedSalesmanId)
        }
    }

    return (
        <>
            <div className="profile-foreground position-relative mx-n4 mt-n4">
                <div className="profile-wid-bg">
                    <img src="/assets/images/ghayar banner.jpg" alt="" className="profile-wid-img" />
                </div>
            </div>
            <div className="pt-4 mb-4 mb-lg-3 pb-lg-4 profile-wrapper">
                <div className="row g-4">

                    <div className="col-auto">
                        <div
                            className="avatar-lg rounded-circle overflow-hidden"
                            style={{
                                width: "100px",
                                height: "100px",
                                minWidth: "100px",
                            }}
                        >
                            <img
                                src={
                                    data?.business_salesman_image
                                        ? `${apiURL}public/salesmans/${data?.business_salesman_image}`
                                        : "/assets/Image.jpg"
                                }
                                alt="user-img"
                                style={{
                                    width: "100%",
                                    height: "100%",
                                    objectFit: "cover"
                                }}
                            />
                        </div>
                    </div>

                    <div className="col">
                        <div className="p-2">
                            {
                                loading ? (
                                    <>
                                        <h3 className="text-white mb-1">LOADING...</h3>
                                        <p className="text-white text-opacity-75 mb-1"></p>
                                    </>
                                ) : (
                                    <>
                                        <h3 className="text-white mb-1">{data?.business_salesmen_name}</h3>
                                        <p className="text-white text-opacity-75 mb-1">
                                            {data?.business_salesmen_contact_number}
                                        </p>

                                        <div className="hstack text-white-50 gap-1">
                                            <div>
                                                <i className="ri-map-pin-user-line me-1 text-white text-opacity-75 fs-16 align-middle" />
                                                {data?.business_salesman_email}
                                            </div>
                                        </div>
                                    </>
                                )
                            }
                        </div>
                    </div>

                    <div className="col-auto ms-auto">
                        <div className="hstack gap-2">

                            {/* Change Salesman button - permission gated */}
                            {canChangeSalesman && (
                                <button
                                    className='btn btn-light btn-label'
                                    onClick={openModal}
                                >
                                    <i className='ri-user-line label-icon align-middle'></i> Change Salesman
                                </button>
                            )}

                            {
                                permissions?.map(item => {
                                    if (item.description === "/Masters/ManageFollowup") {
                                        return (
                                            <Link to={"/Masters/ManageFollowup"} key={item.id || item.description}>
                                                <button className='btn btn-danger btn-label'>
                                                    <i className='ri-phone-line label-icon align-middle'></i> Followup
                                                </button>
                                            </Link>
                                        )
                                    }
                                    return null
                                })
                            }
                        </div>
                    </div>

                </div>
            </div>

            {/* Change Salesman Modal */}
            {showModal && (
                <div
                    className="modal fade show d-block"
                    tabIndex="-1"
                    role="dialog"
                    style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
                    onClick={() => setShowModal(false)}
                >
                    <div
                        className="modal-dialog modal-dialog-centered"
                        role="document"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">Change Salesman</h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={() => setShowModal(false)}
                                ></button>
                            </div>

                            <div className="modal-body">
                                <label className="form-label">Select Salesman</label>
                                {listLoading ? (
                                    <div className="text-muted">Loading salesmen...</div>
                                ) : (
                                    <select
                                        className="form-select"
                                        value={selectedSalesmanId || ""}
                                        onChange={(e) => setSelectedSalesmanId(e.target.value)}
                                    >
                                        <option value="">-- Select Salesman --</option>
                                        {salesmanOptions.map((opt) => (
                                            <option key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </option>
                                        ))}
                                    </select>
                                )}
                            </div>

                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn btn-light"
                                    onClick={() => setShowModal(false)}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    disabled={!selectedSalesmanId || selectedSalesmanId === dash_business_salesman_id}
                                    onClick={handleConfirmChange}
                                >
                                    Confirm Change
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}

export default Navbar