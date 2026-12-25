import { Route, Routes, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { ProtectedRoute } from "./components/layout/ProtectedRoute.jsx";
import { LoginPage } from "./pages/LoginPage.jsx";
import { DashboardPage } from "./pages/DashboardPage.jsx";
import { BotsPage } from "./pages/BotsPage.jsx";
import { BotWizardPage } from "./pages/BotWizardPage.jsx";
import { BotChatPage } from "./pages/BotChatPage.jsx";
import { TasksPage } from "./pages/TasksPage.jsx";
import { TaskDetailPage } from "./pages/TaskDetailPage.jsx";
import { FilesPage } from "./pages/FilesPage.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";

export default function App() {
    return (
        <AuthProvider>
            <Toaster position="bottom-right" toastOptions={{ style: { fontSize: "13px", borderRadius: "10px", background: "#18181b", color: "#f4f4f5", border: "1px solid #27272a" } }} />
            <Routes>
                <Route path="/login" element={<LoginPage mode="login" />} />
                <Route element={<ProtectedRoute />}>
                    <Route path="/" element={<DashboardPage />} />
                    <Route path="/bots" element={<BotsPage />} />
                    <Route path="/bots/new" element={<BotWizardPage />} />
                    <Route path="/bots/:botId/chat" element={<BotChatPage />} />
                    <Route path="/tasks" element={<TasksPage />} />
                    <Route path="/tasks/:id" element={<TaskDetailPage />} />
                    <Route path="/files" element={<FilesPage />} />
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </AuthProvider>
    );
}
