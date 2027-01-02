import React, { useContext, useEffect, useState } from 'react'
import { ConfigContext } from '../../../Context/ConfigContext';
import axios from 'axios';
import DashboardTab from '../Tabs/DashboardTab';
import TargetsTab from '../Tabs/TargetsTab';
import FollowupsTab from '../Tabs/FollowupsTab';
import InquiriesTab from '../Tabs/InquiriesTab';

const TabsMenu = () => {

    const { apiURL, apiHeaderJson, dash_business_salesman_id } = useContext(ConfigContext);
    const headers = apiHeaderJson

    const [activeTab, setActiveTab] = useState("dashboard");
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState({})
    const [salesmanData, setSalesmanData] = useState({})
    const [salesData, setSalesData] = useState({})

    const handleTabChange = (tab) => {
        setActiveTab(tab);
    };

    const getSalesmanData = async () => {
        try {
            setLoading(true)
            const response = await axios.get(`${apiURL}Dashboard/GetDashboardData`, {
                headers,
                params: { business_salesman_id: dash_business_salesman_id }
            })
            const { success, data, salesman_info } = response.data

            if (success) {
                setData(data)
                setSalesmanData(salesman_info)
            }
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    const getDailySalesData = async () => {
        try {
            const response = await axios.get(`${apiURL}Dashboard/GetSalesmanDailySales`, {
                headers,
                params: { business_salesman_id: dash_business_salesman_id }
            })
            const { success, data } = response.data
            if (success) {
                setSalesData(data)
            }
        } catch (error) {
            console.error(error)
        }
    }

    useEffect(() => {
        if (!dash_business_salesman_id) return
        getSalesmanData()
        getDailySalesData()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dash_business_salesman_id])

    return (
        <>
            <div className="d-flex profile-wrapper pt-3">
                <ul className="nav nav-pills animation-nav profile-nav gap-2 gap-lg-3 flex-grow-1" role="tablist">

                    <li className="nav-item">
                        <a
                            className={`nav-link fs-14 ${activeTab === "dashboard" ? "active" : ""}`}
                            role='button'
                            onClick={() => handleTabChange("dashboard")}
                        >
                            <i className="ri-dashboard-3-line d-inline-block d-md-none" />
                            <span className="d-none d-md-inline-block">Dashboard</span>
                        </a>
                    </li>
                    <li className="nav-item">
                        <a
                            className={`nav-link fs-14 ${activeTab === "targets" ? "active" : ""}`}
                            role='button'
                            onClick={() => handleTabChange("targets")}
                        >
                            <i className="mdi mdi-bullseye-arrow d-inline-block d-md-none" />
                            <span className="d-none d-md-inline-block">Targets</span>
                        </a>
                    </li>
                    <li className="nav-item">
                        <a
                            className={`nav-link fs-14 ${activeTab === "followup" ? "active" : ""}`}
                            role='button'
                            onClick={() => handleTabChange("followup")}
                        >
                            <i className="ri-dashboard-3-line d-inline-block d-md-none" />
                            <span className="d-none d-md-inline-block">Followups</span>
                        </a>
                    </li>
                    <li className="nav-item">
                        <a
                            className={`nav-link fs-14 ${activeTab === "inquiries" ? "active" : ""}`}
                            role='button'
                            onClick={() => handleTabChange("inquiries")}
                        >
                            <i className="ri-dashboard-3-line d-inline-block d-md-none" />
                            <span className="d-none d-md-inline-block">Part Inquiries</span>
                        </a>
                    </li>
                </ul>
            </div>
            <div className="tab-content pt-4 text-muted">
                {activeTab === "dashboard" && (
                    <DashboardTab
                        data={data}
                        salesman_data={salesmanData}
                        sales_data={salesData}
                        loading={loading}
                    />
                )}
                {activeTab === "targets" && <TargetsTab />}
                {activeTab === "followup" && <FollowupsTab />}
                {activeTab === "inquiries" && <InquiriesTab />}
            </div>
        </>
    )
}

export default TabsMenu