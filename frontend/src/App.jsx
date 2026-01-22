import React, {useEffect, useState, useContext} from 'react';
import 'react-toastify/dist/ReactToastify.css'
import './styles/tabs.css'
import './styles/global.css'
import { ToastContainer } from 'react-toastify'
import {Routes,Route} from "react-router-dom";
import Login from "./pages/Login"
import SideBar from "./components/SideBar";
import Dashboard from "./pages/Dashboard.jsx";
import EmployeeList from "./pages/employees/EmployeeList.jsx";
import DepartmentList from "./pages/departments/DepartmentList.jsx";
import Contracts from "./pages/contracts/Contracts.jsx";
import ContractPage from "./components/ContractPage.jsx";
import Payroll from "./pages/payroll/Payroll.jsx";
import PayrollFormPage from "./pages/payroll/PayrollFormPage.jsx";
import PerformanceReview from "./pages/kpis/PerformanceReview.jsx";
import Requital from "./pages/rewards/Requital.jsx";
import Reports from "./pages/reports/Reports.jsx";
import PerformanceReviewForm from "./components/PerformanceReviewForm.jsx";
import RequitalForm from "./components/RequitalForm.jsx";
import NavBar from "./components/NavBar.jsx";
import {AuthContext} from "./context/AuthContext.jsx";
import {NotificationProvider} from "./context/NotificationContext.jsx";
import RoleList from "./pages/admin/RoleList.jsx";
import RoleDetail from "./pages/admin/RoleDetail.jsx";
import UserList from "./pages/admin/UserList.jsx";
import UserDetail from "./pages/admin/UserDetail.jsx";
import EmployeeDetail from "./pages/employees/EmployeeDetail.jsx";
import PerformanceDetails from "./pages/kpis/PerformanceDetails.jsx";
import OrganizationTree from "./pages/organization/OrganizationTree.jsx";
import PermissionProtectedRoute from "./components/PermissionProtectedRoute.jsx";
import { MENU_PERMISSIONS } from "./constants/permissions.js";
function App(){
    const { token, isAuthReady } = useContext(AuthContext);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

    if (!isAuthReady) {
        return (
            <div className="bg-gray-50 min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Đang tải...</p>
                </div>
            </div>
        );
    }
    
    return (
        <div className="bg-gray-50 min-h-screen flex flex-col">
            <ToastContainer/>
            {
                !token ?
                    <Login/>
                    :
                    <NotificationProvider>
                        <div className="flex">
                            <SideBar 
                                collapsed={sidebarCollapsed}
                                onCollapseChange={setSidebarCollapsed}
                            />
                            <div 
                                className="flex flex-col min-h-screen transition-all duration-300 ease-in-out"
                                style={{
                                    marginLeft: sidebarCollapsed ? '80px' : '240px',
                                    width: sidebarCollapsed ? 'calc(100vw - 80px)' : 'calc(100vw - 240px)'
                                }}
                            >
                                <div className="fixed top-0 right-0 h-16 bg-white border-b shadow-sm flex items-center px-4 z-50"
                                    style={{
                                        left: sidebarCollapsed ? '80px' : '240px',
                                        width: sidebarCollapsed ? 'calc(100vw - 80px)' : 'calc(100vw - 240px)'
                                    }}>
                                    <NavBar/>
                                </div>
                                <div className="flex-1 text-gray-600 text-base bg-gray overflow-auto pt-16">
                                    <Routes>
                                        <Route path="/" element={
                                            <PermissionProtectedRoute requiredPermission={MENU_PERMISSIONS.DASHBOARD_VIEW}>
                                                <Dashboard/>
                                            </PermissionProtectedRoute>
                                        }/>
                                        <Route path="/nhan-vien" element={
                                            <PermissionProtectedRoute requiredPermission={MENU_PERMISSIONS.EMPLOYEES_VIEW}>
                                                <EmployeeList/>
                                            </PermissionProtectedRoute>
                                        }/>
                                        <Route path="/chi-tiet-nhan-vien/:id" element={
                                            <PermissionProtectedRoute requiredPermission={MENU_PERMISSIONS.EMPLOYEES_VIEW}>
                                                <EmployeeDetail/>
                                            </PermissionProtectedRoute>
                                        }/>
                                        <Route path="/phong-ban" element={<DepartmentList/>}/>
                                        <Route path="/so-do-to-chuc" element={
                                            <PermissionProtectedRoute requiredPermission={MENU_PERMISSIONS.ORGANIZATION_VIEW}>
                                                <OrganizationTree/>
                                            </PermissionProtectedRoute>
                                        }/>
                                        <Route path="/hop-dong" element={
                                            <PermissionProtectedRoute requiredPermission={MENU_PERMISSIONS.CONTRACTS_VIEW}>
                                                <Contracts/>
                                            </PermissionProtectedRoute>
                                        }/>
                                        <Route path="/tao-hop-dong" element={
                                            <PermissionProtectedRoute requiredPermission={MENU_PERMISSIONS.CONTRACTS_VIEW}>
                                                <ContractPage/>
                                            </PermissionProtectedRoute>
                                        }/>
                                        <Route path="/sua-hop-dong/:id" element={
                                            <PermissionProtectedRoute requiredPermission={MENU_PERMISSIONS.CONTRACTS_VIEW}>
                                                <ContractPage/>
                                            </PermissionProtectedRoute>
                                        }/>
                                        <Route path="/luong-phuc-loi" element={
                                            <PermissionProtectedRoute requiredPermission={MENU_PERMISSIONS.PAYROLL_VIEW}>
                                                <Payroll/>
                                            </PermissionProtectedRoute>
                                        }/>
                                        <Route path="/tao-khoan-luong" element={
                                            <PermissionProtectedRoute requiredPermission={MENU_PERMISSIONS.PAYROLL_VIEW}>
                                                <PayrollFormPage/>
                                            </PermissionProtectedRoute>
                                        }/>
                                        <Route path="/sua-khoan-luong/:id" element={
                                            <PermissionProtectedRoute requiredPermission={MENU_PERMISSIONS.PAYROLL_VIEW}>
                                                <PayrollFormPage/>
                                            </PermissionProtectedRoute>
                                        }/>
                                        <Route path="/hieu-suat-lam-viec" element={
                                            <PermissionProtectedRoute requiredPermission={MENU_PERMISSIONS.PERFORMANCE_VIEW}>
                                                <PerformanceReview/>
                                            </PermissionProtectedRoute>
                                        }/>
                                        <Route path="/chi-tiet-hieu-suat-nhan-vien/:id" element={
                                            <PermissionProtectedRoute requiredPermission={MENU_PERMISSIONS.PERFORMANCE_VIEW}>
                                                <PerformanceDetails/>
                                            </PermissionProtectedRoute>
                                        }/>
                                        <Route path="/tao-danh-gia" element={
                                            <PermissionProtectedRoute requiredPermission={MENU_PERMISSIONS.PERFORMANCE_VIEW}>
                                                <PerformanceReviewForm/>
                                            </PermissionProtectedRoute>
                                        }/>
                                        <Route path="/sua-danh-gia/:id" element={
                                            <PermissionProtectedRoute requiredPermission={MENU_PERMISSIONS.PERFORMANCE_VIEW}>
                                                <PerformanceReviewForm/>
                                            </PermissionProtectedRoute>
                                        }/>
                                        <Route path="/thuong-ky-luat" element={
                                            <PermissionProtectedRoute requiredPermission={MENU_PERMISSIONS.REQUITAL_VIEW}>
                                                <Requital/>
                                            </PermissionProtectedRoute>
                                        }/>
                                        <Route path="/them-moi-thuong-ky-luat" element={
                                            <PermissionProtectedRoute requiredPermission={MENU_PERMISSIONS.REQUITAL_VIEW}>
                                                <RequitalForm/>
                                            </PermissionProtectedRoute>
                                        }/>
                                        <Route path="/sua-thuong-ky-luat/:id" element={
                                            <PermissionProtectedRoute requiredPermission={MENU_PERMISSIONS.REQUITAL_VIEW}>
                                                <RequitalForm/>
                                            </PermissionProtectedRoute>
                                        }/>
                                        <Route path="/bao-cao-va-thong-ke" element={
                                            <PermissionProtectedRoute requiredPermission={MENU_PERMISSIONS.REPORTS_VIEW}>
                                                <Reports/>
                                            </PermissionProtectedRoute>
                                        }/>
                                        <Route path="/test-permission" element={
                                            <PermissionProtectedRoute requiredPermission="FAKE_PERMISSION">
                                                <div>Bạn sẽ không bao giờ thấy nội dung này!</div>
                                            </PermissionProtectedRoute>
                                        }/>
                                        <Route path="/nguoi-dung" element={
                                            <PermissionProtectedRoute requiredPermission={MENU_PERMISSIONS.ADMIN_ACCESS}>
                                                <UserList/>
                                            </PermissionProtectedRoute>
                                        }/>
                                        <Route path="/chi-tiet-nguoi-dung/:id" element={
                                            <PermissionProtectedRoute requiredPermission={MENU_PERMISSIONS.ADMIN_ACCESS}>
                                                <UserDetail/>
                                            </PermissionProtectedRoute>
                                        }/>
                                        <Route path="/vai-tro" element={
                                            <PermissionProtectedRoute requiredPermission={MENU_PERMISSIONS.ROLES_VIEW}>
                                                <RoleList/>
                                            </PermissionProtectedRoute>
                                        }/>
                                        <Route path="/chi-tiet-vai-tro/:id" element={
                                            <PermissionProtectedRoute requiredPermission={MENU_PERMISSIONS.ROLES_VIEW}>
                                                <RoleDetail/>
                                            </PermissionProtectedRoute>
                                        }/>
                                        <Route/>
                                    </Routes>
                                </div>
                            </div>
                        </div>
                    </NotificationProvider>
            }
        </div>
    );
}

export default App;