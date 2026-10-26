import { useState } from 'react'
import { DateFormater } from '../../../Components/GlobalFunctions'

const AchievementStats = ({
    aboveTargetData = [],
    belowTargetData = [],
    selectedMonth,
    onMonthChange
}) => {
    const [activeTab, setActiveTab] = useState('above')

    const order_currency = process.env.REACT_APP_CURRENCY;

    const renderTable = (data, type) => {
        const isAbove = type === 'above'

        return (
            <div className="table-responsive mt-3">
                {data.length > 0 ? (
                    <table className="table align-middle table-striped table-hover table-nowrap mb-0">
                        <thead className="table-light">
                            <tr>
                                <th>Salesman</th>
                                <th>Email</th>
                                <th>Contact</th>
                                <th>From Date</th>
                                <th>To Date</th>
                                <th className="text-end">Target ({order_currency})</th>
                                <th className="text-end">Achievement ({order_currency})</th>
                                <th className={`text-end fw-semibold ${isAbove ? 'text-success' : 'text-danger'}`}>
                                    {isAbove ? '+ Difference' : '− Difference'}
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((item, index) => (
                                <tr key={item?.business_salesman_id}>
                                    <td>
                                        <div className="fw-semibold">{item?.business_salesman_name || '-'}</div>
                                    </td>
                                    <td>{item?.business_salesman_email || '-'}</td>
                                    <td>{item?.business_salesman_contact_number || '-'}</td>
                                    <td className='text-dark fw-bold'>{DateFormater(item?.business_salesman_target_from) || '-'}</td>
                                    <td className='text-dark fw-bold'>{DateFormater(item?.business_salesman_target_to) || '-'}</td>


                                    <td className='text-success fw-bold text-end'>{item?.total_target?.toLocaleString()}</td>

                                    <td className="text-end text-primary fw-semibold">
                                        {item?.total_achievement?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </td>
                                    <td className={`text-end fw-semibold ${isAbove ? 'text-success' : 'text-danger'}`}>
                                        {item?.difference?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <div className="text-muted text-center py-4">
                        <i className="ri-information-line me-1"></i>No records found
                    </div>
                )}
            </div>
        )
    }

    return (
        <div className="col-12">
            <div className="card">
                <div className="card-header">
                    <div className="d-flex justify-content-between align-items-center">

                        <h5 className="mb-0" style={{ color: "#132530" }}>
                            <i className="ri-bar-chart-2-line me-2"></i>
                            Salesman Achievement Report
                        </h5>

                        <div className="d-flex align-items-center gap-2">
                            <label className="mb-0 fw-semibold text-muted">
                                Month
                            </label>

                            <input
                                type="month"
                                className="form-control form-control-sm"
                                value={selectedMonth}
                                onChange={(e) => onMonthChange(e.target.value)}
                            />
                        </div>

                    </div>
                </div>
                <div className="card-body">
                    {/* Tabs */}
                    <ul className="nav nav-tabs nav-tabs-custom nav-dark mb-3" role="tablist">
                        <li className="nav-item">
                            <button
                                className={`nav-link fw-semibold ${activeTab === 'above' ? 'active' : ''}`}
                                onClick={() => setActiveTab('above')}
                                role="tab"
                            >
                                <i className="ri-arrow-up-line me-1 text-success"></i>
                                Above Target
                                <span className="badge bg-success-subtle text-success rounded-pill ms-2">
                                    {aboveTargetData.length}
                                </span>
                            </button>
                        </li>
                        <li className="nav-item">
                            <button
                                className={`nav-link fw-semibold ${activeTab === 'below' ? 'active' : ''}`}
                                onClick={() => setActiveTab('below')}
                                role="tab"
                            >
                                <i className="ri-arrow-down-line me-1 text-danger"></i>
                                Below Target
                                <span className="badge bg-danger-subtle text-danger rounded-pill ms-2">
                                    {belowTargetData.length}
                                </span>
                            </button>
                        </li>
                    </ul>

                    {/* Tab content */}
                    <div className="tab-content text-muted">
                        <div className={`tab-pane fade ${activeTab === 'above' ? 'show active' : ''}`}>
                            {renderTable(aboveTargetData, 'above')}
                        </div>
                        <div className={`tab-pane fade ${activeTab === 'below' ? 'show active' : ''}`}>
                            {renderTable(belowTargetData, 'below')}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AchievementStats
