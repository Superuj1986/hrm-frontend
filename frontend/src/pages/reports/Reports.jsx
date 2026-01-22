import { useEffect, useMemo, useState } from 'react';
import { Select, Card, Table, Spin, Typography, Tag, Statistic, Row, Col, DatePicker } from 'antd';
import { Column } from '@ant-design/plots';
import { TrophyOutlined, UserOutlined, BarChartOutlined, BankOutlined } from '@ant-design/icons';
import axios from 'axios';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

const API_BASE = 'http://localhost:8080/api';

const yearOptions = [
  { label: '2025', value: 2025 },
  { label: '2024', value: 2024 },
  { label: '2023', value: 2023 },
  { label: '2022', value: 2022 },
  { label: '2021', value: 2021 },
  { label: '2020', value: 2020 }
];

function numberFmt(n) {
  if (n == null) return '-';
  return Number(n).toFixed(2);
}

function useFetch(url, params = {}, enabled = true) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancel = false;
    async function run() {
      if (!enabled) return;
      setLoading(true);
      setError(null);
      try {
        const { data } = await axios.get(url, { params });
        if (!cancel) setData(data);
      } catch (e) {
        if (!cancel) setError(e);
      } finally {
        if (!cancel) setLoading(false);
      }
    }
    run();
    return () => {
      cancel = true;
    };
  }, [url, JSON.stringify(params), enabled]);

  return { data, loading, error };
}

const Reports = () => {
  const [filterType, setFilterType] = useState('all-time');
  const [selectedYear, setSelectedYear] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(null);

  const getApiUrls = () => {
    const baseUrl = `${API_BASE}/kpi-report`;
    
    switch (filterType) {
      case 'month':
        return {
          allEmployees: `${baseUrl}/all-employee/month`,
          top5Employees: `${baseUrl}/employee-top5/month`,
          allDepartments: `${baseUrl}/all-department/month`,
          top5Departments: `${baseUrl}/department-top5/month`,
          params: { period: selectedMonth ? selectedMonth.format('YYYY-MM') : null }
        };
      case 'year':
        return {
          allEmployees: `${baseUrl}/all-employee/year`,
          top5Employees: `${baseUrl}/employee-top5/year`,
          allDepartments: `${baseUrl}/all-department/year`,
          top5Departments: `${baseUrl}/department-top5/year`,
          params: { year: selectedYear }
        };
      default:
        return {
          allEmployees: `${baseUrl}/all-employee/all-time`,
          top5Employees: `${baseUrl}/employee-top5/all-time`,
          allDepartments: `${baseUrl}/all-department/all-time`,
          top5Departments: `${baseUrl}/department-top5/all-time`,
          params: {}
        };
    }
  };

  const apiUrls = getApiUrls();
  const shouldFetch = filterType === 'all-time' || 
                    (filterType === 'year' && selectedYear) || 
                    (filterType === 'month' && selectedMonth);

  const { data: allEmployeesData, loading: loadingAllEmployees } = useFetch(
    apiUrls.allEmployees,
    apiUrls.params,
    shouldFetch
  );

  const { data: top5EmployeesData, loading: loadingTop5Employees } = useFetch(
    apiUrls.top5Employees,
    apiUrls.params,
    shouldFetch
  );

  const { data: allDepartmentsData, loading: loadingAllDepartments } = useFetch(
    apiUrls.allDepartments,
    apiUrls.params,
    shouldFetch
  );

  const { data: top5DepartmentsData, loading: loadingTop5Departments } = useFetch(
    apiUrls.top5Departments,
    apiUrls.params,
    shouldFetch
  );

  const handleFilterTypeChange = (value) => {
    setFilterType(value);
    if (value === 'all-time') {
      setSelectedYear(null);
      setSelectedMonth(null);
    }
  };

  const handleYearChange = (value) => {
    setSelectedYear(value);
    setSelectedMonth(null);
  };

  const handleMonthChange = (value) => {
    setSelectedMonth(value);
    setSelectedYear(null);
  };

  const clearFilters = () => {
    setFilterType('all-time');
    setSelectedYear(null);
    setSelectedMonth(null);
  };

  const employeeBarData = useMemo(() => {
    if (!allEmployeesData) return [];
    return allEmployeesData.map((d) => ({
      name: d.employeeName || d.employeeId,
      score: d.totalScore ?? 0,
    }));
  }, [allEmployeesData]);

  const top5BarData = useMemo(() => {
    if (!top5EmployeesData) return [];
    return top5EmployeesData.map((d) => ({
      name: d.employeeName || d.employeeId,
      score: d.totalScore ?? 0,
    }));
  }, [top5EmployeesData]);

  const departmentBarData = useMemo(() => {
    if (!allDepartmentsData) return [];
    return allDepartmentsData.map((d) => ({
      name: d.departmentName || d.departmentId,
      score: d.totalScore ?? 0,
    }));
  }, [allDepartmentsData]);

  const top5DeptBarData = useMemo(() => {
    if (!top5DepartmentsData) return [];
    return top5DepartmentsData.map((d) => ({
      name: d.departmentName || d.departmentId,
      score: d.totalScore ?? 0,
    }));
  }, [top5DepartmentsData]);

  const departmentColumns = [
    { 
      title: 'Hạng', 
      key: 'rank',
      width: 80,
      render: (_, __, index) => (
        <div className="text-center">
          <div className="text-lg font-bold text-green-600">#{index + 1}</div>
        </div>
      )
    },
    { 
      title: 'Phòng ban', 
      dataIndex: 'departmentName',
      key: 'departmentName',
      width: 200,
      render: (name, record) => (
        <div className="flex items-center">
          <BankOutlined className="text-green-500 mr-2" />
          <div>
            <div className="font-medium">{name || record.departmentId}</div>
            <div className="text-xs text-gray-500">ID: {record.departmentId}</div>
          </div>
        </div>
      )
    },
    {
      title: 'Tổng điểm',
      dataIndex: 'totalScore',
      key: 'totalScore',
      width: 120,
      render: (score) => (
        <div className="text-center">
          <div className="text-lg font-bold text-green-600">{numberFmt(score)}</div>
        </div>
      ),
      sorter: (a, b) => (a.totalScore ?? 0) - (b.totalScore ?? 0),
    }
  ];

  const top5DeptColumns = [
    { 
      title: 'Hạng', 
      key: 'rank',
      width: 80,
      render: (_, __, index) => {
        const medals = ['🥇', '🥈', '🥉'];
        return (
          <div className="text-center">
            <div className="text-2xl">{medals[index] || `#${index + 1}`}</div>
            <div className="text-xs text-gray-500">#{index + 1}</div>
          </div>
        );
      }
    },
    { 
      title: 'Phòng ban', 
      dataIndex: 'departmentName',
      key: 'departmentName',
      render: (name, record) => (
        <div className="flex items-center">
          <BankOutlined className="text-green-500 mr-2" />
          <div>
            <div className="font-medium">{name || record.departmentId}</div>
            <div className="text-xs text-gray-500">ID: {record.departmentId}</div>
          </div>
        </div>
      )
    },
    {
      title: 'Tổng điểm',
      dataIndex: 'totalScore',
      key: 'totalScore',
      width: 120,
      render: (score) => (
        <div className="text-center">
          <div className="text-lg font-bold text-green-600">{numberFmt(score)}</div>
        </div>
      )
    }
  ];
  const employeeColumns = [
    { 
      title: 'Hạng', 
      key: 'rank',
      width: 80,
      render: (_, __, index) => (
        <div className="text-center">
          <div className="text-lg font-bold text-blue-600">#{index + 1}</div>
        </div>
      )
    },
    { 
      title: 'Nhân viên', 
      dataIndex: 'employeeName',
      key: 'employeeName',
      width: 200,
      render: (name, record) => (
        <div className="flex items-center">
          <UserOutlined className="text-blue-500 mr-2" />
          <div>
            <div className="font-medium">{name || record.employeeId}</div>
            <div className="text-xs text-gray-500">ID: {record.employeeId}</div>
          </div>
        </div>
      )
    },
    {
      title: 'Tổng điểm',
      dataIndex: 'totalScore',
      key: 'totalScore',
      width: 120,
      render: (score) => (
        <div className="text-center">
          <div className="text-lg font-bold text-green-600">{numberFmt(score)}</div>
        </div>
      ),
      sorter: (a, b) => (a.totalScore ?? 0) - (b.totalScore ?? 0),
    }
  ];

  const top5Columns = [
    { 
      title: 'Hạng', 
      key: 'rank',
      width: 80,
      render: (_, __, index) => {
        const medals = ['🥇', '🥈', '🥉'];
        return (
          <div className="text-center">
            <div className="text-2xl">{medals[index] || `#${index + 1}`}</div>
            <div className="text-xs text-gray-500">#{index + 1}</div>
          </div>
        );
      }
    },
    { 
      title: 'Nhân viên', 
      dataIndex: 'employeeName',
      key: 'employeeName',
      render: (name, record) => (
        <div className="flex items-center">
          <UserOutlined className="text-blue-500 mr-2" />
          <div>
            <div className="font-medium">{name || record.employeeId}</div>
            <div className="text-xs text-gray-500">ID: {record.employeeId}</div>
          </div>
        </div>
      )
    },
    {
      title: 'Tổng điểm',
      dataIndex: 'totalScore',
      key: 'totalScore',
      width: 120,
      render: (score) => (
        <div className="text-center">
          <div className="text-lg font-bold text-green-600">{numberFmt(score)}</div>
        </div>
      )
    }
  ];

  const columnCfg = (data, xField = 'name', yField = 'score', color = '#1677ff') => ({
    data,
    xField,
    yField,
    label: { 
      position: 'top', 
      formatter: (v) => Number(v).toFixed(2),
      style: { fontSize: 12, fontWeight: 'bold' }
    },
    color,
    columnStyle: { radius: [4, 4, 0, 0] },
    tooltip: { 
      formatter: (datum) => ({ name: 'Tổng điểm', value: numberFmt(datum[yField]) }),
      title: (__, datum) => datum[xField]
    },
    xAxis: {
      label: {
        autoRotate: true,
        style: { fontSize: 12 }
      }
    },
    yAxis: {
      label: {
        formatter: (v) => Number(v).toFixed(1)
      }
    },
    interactions: [
      { type: 'element-active' },
      { type: 'element-selected' }
    ],
    animation: {
      appear: {
        animation: 'scale-in-y',
        duration: 1000,
      },
    },
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4">
        <div className="max-w-full mx-auto space-y-6">
          <div className="text-center mb-6">
            <Title level={2} className="text-2xl font-bold text-gray-800 mb-2">
              📊 Báo cáo Điểm số KPI
            </Title>
            <Text className="text-gray-600">Thống kê và xếp hạng điểm số KPI của nhân viên và phòng ban</Text>
          </div>

          <div className="max-w-5xl mx-auto mb-6 px-2">
            <Card className="shadow-sm border rounded-lg">
              <div className="flex items-center justify-between mb-4">
                <Title level={4} className="mb-0 text-gray-800">🔍 Bộ lọc báo cáo</Title>
              </div>
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={8} md={8}>
                  <div>
                    <Text strong className="text-gray-700">Loại thống kê</Text>
                    <Select
                      className="w-full"
                      value={filterType}
                      onChange={handleFilterTypeChange}
                      options={[
                        { label: 'Tất cả thời gian', value: 'all-time' },
                        { label: 'Theo năm', value: 'year' },
                        { label: 'Theo tháng', value: 'month' }
                      ]}
                    />
                  </div>
                </Col>
                
                {filterType === 'year' && (
                  <Col xs={24} sm={8} md={8}>
                    <div>
                      <Text strong className="text-gray-700">Chọn năm</Text>
                      <Select
                        className="w-full"
                        placeholder="Chọn năm"
                        value={selectedYear}
                        onChange={handleYearChange}
                        options={yearOptions}
                      />
                    </div>
                  </Col>
                )}

                {filterType === 'month' && (
                  <Col xs={24} sm={8} md={8}>
                    <div>
                      <Text strong className="text-gray-700">Chọn tháng</Text>
                      <DatePicker
                        picker="month"
                        format="YYYY-MM"
                        className="w-full"
                        placeholder="Chọn tháng"
                        value={selectedMonth}
                        onChange={handleMonthChange}
                      />
                    </div>
                  </Col>
                )}
              </Row>
            </Card>
          </div>

          {(filterType !== 'all-time' || selectedYear || selectedMonth) && (
            <div className="max-w-5xl mx-auto mb-6 px-2">
              <Card className="shadow-sm border rounded-lg bg-blue-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Text strong className="text-gray-800 mr-4">Bộ lọc hiện tại:</Text>
                    <div className="flex flex-wrap gap-2">
                      {filterType === 'year' && selectedYear && (
                        <Tag color="green">Năm: {selectedYear}</Tag>
                      )}
                      {filterType === 'month' && selectedMonth && (
                        <Tag color="orange">Tháng: {selectedMonth.format('MM/YYYY')}</Tag>
                      )}
                      {filterType === 'all-time' && (
                        <Tag color="blue">Tất cả thời gian</Tag>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={clearFilters}
                    className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                  >
                    Xóa bộ lọc
                  </button>
                </div>
              </Card>
            </div>
          )}

          <Row gutter={[16, 16]} className="mb-6">
            <Col xs={24} sm={6}>
              <Card className="shadow-sm border rounded-lg text-center">
                <Statistic
                  title="Tổng nhân viên"
                  value={allEmployeesData?.length || 0}
                  prefix={<UserOutlined style={{ color: '#1890ff' }} />}
                  valueStyle={{ color: '#1890ff' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={6}>
              <Card className="shadow-sm border rounded-lg text-center">
                <Statistic
                  title="Tổng phòng ban"
                  value={allDepartmentsData?.length || 0}
                  prefix={<BankOutlined style={{ color: '#52c41a' }} />}
                  valueStyle={{ color: '#52c41a' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={6}>
              <Card className="shadow-sm border rounded-lg text-center">
                <Statistic
                  title="Điểm cao nhất (NV)"
                  value={allEmployeesData?.[0]?.totalScore || 0}
                  precision={2}
                  prefix={<TrophyOutlined style={{ color: '#faad14' }} />}
                  valueStyle={{ color: '#faad14' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={6}>
              <Card className="shadow-sm border rounded-lg text-center">
                <Statistic
                  title="Điểm cao nhất (PB)"
                  value={allDepartmentsData?.[0]?.totalScore || 0}
                  precision={2}
                  prefix={<TrophyOutlined style={{ color: '#722ed1' }} />}
                  valueStyle={{ color: '#722ed1' }}
                />
              </Card>
            </Col>
          </Row>

          <Row gutter={[16, 16]} className="mb-6">
            <Col xs={24} lg={12}>
              <Card className="shadow-sm border rounded-lg">
                <div className="flex items-center mb-4">
                  <UserOutlined className="text-blue-600 mr-2" />
                  <Title level={4} className="mb-0">📊 Biểu đồ Điểm số Tất cả Nhân viên</Title>
                </div>
                {loadingAllEmployees ? (
                  <div className="flex justify-center py-12">
                    <Spin size="large" />
                  </div>
                ) : employeeBarData.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-96 text-gray-500">
                    <UserOutlined style={{ fontSize: '48px', marginBottom: '16px' }} />
                    <Text type="secondary">Không có dữ liệu điểm số</Text>
                  </div>
                ) : (
                  <div className="h-96">
                    <Column {...columnCfg(employeeBarData, 'name', 'score', '#1890ff')} />
                  </div>
                )}
              </Card>
            </Col>

            <Col xs={24} lg={12}>
              <Card className="shadow-sm border rounded-lg">
                <div className="flex items-center mb-4">
                  <BankOutlined className="text-green-600 mr-2" />
                  <Title level={4} className="mb-0">🏢 Biểu đồ Điểm số Tất cả Phòng ban</Title>
                </div>
                {loadingAllDepartments ? (
                  <div className="flex justify-center py-12">
                    <Spin size="large" />
                  </div>
                ) : departmentBarData.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-96 text-gray-500">
                    <BankOutlined style={{ fontSize: '48px', marginBottom: '16px' }} />
                    <Text type="secondary">Không có dữ liệu điểm số phòng ban</Text>
                  </div>
                ) : (
                  <div className="h-96">
                    <Column {...columnCfg(departmentBarData, 'name', 'score', '#52c41a')} />
                  </div>
                )}
              </Card>
            </Col>
          </Row>

          <Row gutter={[16, 16]} className="mb-6">
            <Col xs={24} lg={12}>
              <Card className="shadow-sm border rounded-lg">
                <div className="flex items-center mb-4">
                  <TrophyOutlined className="text-yellow-600 mr-2" />
                  <Title level={4} className="mb-0">🏆 Biểu đồ Top 5 Nhân viên Xuất sắc</Title>
                </div>
                {loadingTop5Employees ? (
                  <div className="flex justify-center py-12">
                    <Spin size="large" />
                  </div>
                ) : top5BarData.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-96 text-gray-500">
                    <TrophyOutlined style={{ fontSize: '48px', marginBottom: '16px' }} />
                    <Text type="secondary">Không có dữ liệu top 5</Text>
                  </div>
                ) : (
                  <div className="h-96">
                    <Column {...columnCfg(top5BarData, 'name', 'score', '#faad14')} />
                  </div>
                )}
              </Card>
            </Col>

            <Col xs={24} lg={12}>
              <Card className="shadow-sm border rounded-lg">
                <div className="flex items-center mb-4">
                  <TrophyOutlined className="text-purple-600 mr-2" />
                  <Title level={4} className="mb-0">🏆 Biểu đồ Top 5 Phòng ban Xuất sắc</Title>
                </div>
                {loadingTop5Departments ? (
                  <div className="flex justify-center py-12">
                    <Spin size="large" />
                  </div>
                ) : top5DeptBarData.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-96 text-gray-500">
                    <TrophyOutlined style={{ fontSize: '48px', marginBottom: '16px' }} />
                    <Text type="secondary">Không có dữ liệu top 5 phòng ban</Text>
                  </div>
                ) : (
                  <div className="h-96">
                    <Column {...columnCfg(top5DeptBarData, 'name', 'score', '#722ed1')} />
                  </div>
                )}
              </Card>
            </Col>
          </Row>

          <Row gutter={[16, 16]} className="mb-6">
            <Col xs={24} lg={12}>
              <Card className="shadow-sm border rounded-lg">
                <div className="flex items-center mb-4">
                  <UserOutlined className="text-blue-600 mr-2" />
                  <Title level={4} className="mb-0">📋 Bảng xếp hạng Tất cả Nhân viên</Title>
                </div>
                {loadingAllEmployees ? (
                  <div className="flex justify-center py-8">
                    <Spin />
                  </div>
                ) : (
                  <Table
                    size="small"
                    dataSource={allEmployeesData || []}
                    columns={employeeColumns}
                    rowKey={(record) => record.employeeId}
                    pagination={{ pageSize: 10, showSizeChanger: true }}
                    scroll={{ x: 400 }}
                  />
                )}
              </Card>
            </Col>

            <Col xs={24} lg={12}>
              <Card className="shadow-sm border rounded-lg">
                <div className="flex items-center mb-4">
                  <TrophyOutlined className="text-yellow-600 mr-2" />
                  <Title level={4} className="mb-0">🏆 Top 5 Nhân viên Xuất sắc</Title>
                </div>
                {loadingTop5Employees ? (
                  <div className="flex justify-center py-8">
                    <Spin />
                  </div>
                ) : (
                  <Table
                    size="small"
                    dataSource={top5EmployeesData || []}
                    columns={top5Columns}
                    rowKey={(record) => record.employeeId}
                    pagination={false}
                  />
                )}
              </Card>
            </Col>
          </Row>

          <Row gutter={[16, 16]} className="mb-6">
            <Col xs={24} lg={12}>
              <Card className="shadow-sm border rounded-lg">
                <div className="flex items-center mb-4">
                  <BankOutlined className="text-green-600 mr-2" />
                  <Title level={4} className="mb-0">🏢 Bảng xếp hạng Tất cả Phòng ban</Title>
                </div>
                {loadingAllDepartments ? (
                  <div className="flex justify-center py-8">
                    <Spin />
                  </div>
                ) : (
                  <Table
                    size="small"
                    dataSource={allDepartmentsData || []}
                    columns={departmentColumns}
                    rowKey={(record) => record.departmentId}
                    pagination={{ pageSize: 10, showSizeChanger: true }}
                    scroll={{ x: 400 }}
                  />
                )}
              </Card>
            </Col>

            <Col xs={24} lg={12}>
              <Card className="shadow-sm border rounded-lg">
                <div className="flex items-center mb-4">
                  <TrophyOutlined className="text-purple-600 mr-2" />
                  <Title level={4} className="mb-0">🏆 Top 5 Phòng ban Xuất sắc</Title>
                </div>
                {loadingTop5Departments ? (
                  <div className="flex justify-center py-8">
                    <Spin />
                  </div>
                ) : (
                  <Table
                    size="small"
                    dataSource={top5DepartmentsData || []}
                    columns={top5DeptColumns}
                    rowKey={(record) => record.departmentId}
                    pagination={false}
                  />
                )}
              </Card>
            </Col>
          </Row>
        </div>
      </div>
    </div>
  );
};

export default Reports;