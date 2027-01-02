import React, { useContext, useEffect, useState } from 'react'
import { ConfigContext } from '../../../Context/ConfigContext'
import axios from 'axios'
import { NoRecords, TableRows } from '../../Shimmer'
import { DateFormater } from '../../GlobalFunctions'

const InquiriesTab = () => {

    const { apiHeaderJson, apiURL, dash_business_salesman_id } = useContext(ConfigContext)

    const [data, setData] = useState([])
    const [loading, setLoading] = useState(true)

    const order_currency = process.env.REACT_APP_CURRENCY;

    const getList = async () => {
        try {
            const headers = apiHeaderJson
            const response = await axios.get(`${apiURL}Masters/GetSalesmanPartInquiry`, {
                headers,
                params: { business_salesman_id: dash_business_salesman_id }
            })
            const { success, data } = response.data

            if (success) {
                setData(data)
            }
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        if (!dash_business_salesman_id) return;
        getList()
    }, [dash_business_salesman_id])

    return (
        <>
            <div className='tab-pane fade show active'>
                <div className="col-md-12">
                    <div className="card">
                        <div className="card-header">
                            <h4 className="mb-0">Part Inquiries List</h4>
                        </div>

                        <div className="card-body">
                            <div className="table-responsive table-card">
                                <table className="table table-bordered table-striped table-hover mb-0 table-nowrap">
                                    {loading ? (
                                        <TableRows rows="10" colspan="7" />
                                    ) : (
                                        <>
                                            <thead className="table-light text-center">
                                                <tr>
                                                    <th>Salesman Id</th>
                                                    <th>Part</th>
                                                    <th>Brand</th>
                                                    <th>Part Number</th>
                                                    <th>Quantity</th>
                                                    <th>Market Price</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {data.length > 0 ? (
                                                    data.map((row) => (
                                                        <tr key={row.business_salesman_followup_id} className="text-center">
                                                            <td className='text-dark fw-bold'>{row.business_salesman_id}</td>
                                                            <td>{row.request_part_name}</td>
                                                            <td>{row.request_brand_name}</td>
                                                            <td>
                                                                <span
                                                                    className="text-ellipsis"
                                                                    title={row?.request_part_number}
                                                                >
                                                                    {row?.request_part_number}
                                                                </span>
                                                            </td>
                                                            <td className='text-dark fw-bold'>{row.request_part_qty}</td>
                                                            <td className='text-danger fw-bold'>{row.request_part_market_price} {order_currency}</td>
                                                        </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan={7}><NoRecords /></td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </>
                                    )}
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default InquiriesTab