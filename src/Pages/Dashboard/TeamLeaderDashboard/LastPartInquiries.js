import { Link } from 'react-router-dom'
import { DateFormater } from '../../../Components/GlobalFunctions'

const LastPartInquiries = ({ inquiryData }) => {
    const order_currency = process.env.REACT_APP_CURRENCY;
    return (
        <>
            <div className='col-md-12'>
                <div className="card shadow-sm">

                    <div className="card-header text-white d-flex justify-content-between align-items-center">
                        <h5 className="mb-0">Last 5 Part Inquiries</h5>

                        <Link to="/Request/RequestPartInquiryList" className="btn btn-dark btn-sm btn-label right">
                            View More <i className='ri-arrow-right-line label-icon' />
                        </Link>
                    </div>

                    <div className="card-body">
                        <div className="table-responsive">
                            <table className="table table-borderless table-striped table-nowrap mb-0">
                                <thead className="table-light">
                                    <tr>
                                        <th>Salesman Name</th>
                                        <th>Part Name</th>
                                        <th>Brand</th>
                                        <th>Part Number</th>
                                        <th>Qty</th>
                                        <th>Market Price</th>
                                        <th>Request Date</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {inquiryData.length === 0 ? (
                                        <tr>
                                            <td colSpan="10" className="text-center py-3">
                                                No last part inquiries found.
                                            </td>
                                        </tr>
                                    ) : (
                                        inquiryData.map((item, index) => (
                                            <tr key={item?.inventory_part_request_id}>
                                                <td className='text-dark fw-bold'>{item?.business_salesmen_name}</td>
                                                <td className='text-primary fw-bold'>{item?.request_part_name}</td>
                                                <td>{item?.request_brand_name}</td>
                                                <td>{item?.request_part_number}</td>
                                                <td className='text-success fw-bold'>{item?.request_part_qty}</td>
                                                <td className='text-danger fw-bold'>{item?.request_part_market_price} {order_currency}</td>
                                                <td className='text-dark fw-bold'>{DateFormater(item?.request_date)}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default LastPartInquiries
