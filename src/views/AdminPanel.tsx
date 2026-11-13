import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "@/lib/router-compat";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { EnhancedDashboard } from "@/components/admin/EnhancedDashboard";
import { PaymentManagement } from "@/components/admin/PaymentManagement";
import { PaymentIncidentBanner, PaymentOperations } from "@/components/admin/PaymentOperations";
import { OrderManagement } from "@/components/admin/OrderManagement";
import { ActivityLogs } from "@/components/admin/ActivityLogs";
import { ProductsList } from "@/components/admin/ProductsList";
import { OffersCouponsHub } from "@/components/admin/hubs/OffersCouponsHub";
import { ReferralsRewardsHub } from "@/components/admin/hubs/ReferralsRewardsHub";
import { SystemHealthHub } from "@/components/admin/hubs/SystemHealthHub";
import { DatabaseHub } from "@/components/admin/hubs/DatabaseHub";
import { ProductsHub } from "@/components/admin/hubs/ProductsHub";
import { ProductManagement } from "@/components/admin/ProductManagement";
import { AddProduct } from "@/components/admin/AddProduct";
import { EditProduct } from "@/components/admin/EditProduct";
import { UserData } from "@/components/admin/UserData";
import { SupabaseLimits } from "@/components/admin/SupabaseLimits";
import { GameProductPrices } from "@/components/admin/GameProductPrices";
import NotificationsManager from "@/components/admin/NotificationsManager";
import { BannerManager } from "@/components/admin/BannerManager";

import { DynamicProductManager } from "@/components/admin/DynamicProductManager";
import { GamePageDescriptionsManager } from "@/components/admin/GamePageDescriptionsManager";
import { CouponRulesManager } from "@/components/admin/CouponRulesManager";

import { CategoryManager } from "@/components/admin/CategoryManager";
import { OfferManager } from "@/components/admin/OfferManager";
import { VoucherInventory } from "@/components/admin/VoucherInventory";
import { UGMlbbDashboard } from "@/components/admin/UGMlbbDashboard";
import { AdminAppDownload } from "@/components/admin/AdminAppDownload";
import { RewardMilestoneManager } from "@/components/admin/RewardMilestoneManager";
import { ReferralManager } from "@/components/admin/ReferralManager";
import { ServiceStatus } from "@/components/admin/ServiceStatus";
import { TicketManager } from "@/components/admin/TicketManager";
import { AnnouncementManager } from "@/components/admin/AnnouncementManager";
import { UserAnalytics } from "@/components/admin/UserAnalytics";
import { MaintenanceLog } from "@/components/admin/MaintenanceLog";
import { DatabaseManagement } from "@/components/admin/DatabaseManagement";
import { SystemHealthMonitor } from "@/components/admin/SystemHealthMonitor";
import { ProfitCalculator } from "@/components/admin/ProfitCalculator";
import { checkAdminAccess } from "@/lib/adminApi";
import { useAdminPushNotifications } from "@/hooks/useAdminPushNotifications";
import { toast } from "sonner";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";

const AdminPanel = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeSection, setActiveSection] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const { isSupported, isSubscribed, permission, requestAndSubscribe } = useAdminPushNotifications();

  // Deep-link: read ?section= param on load
  useEffect(() => {
    const section = searchParams.get("section");
    if (section) {
      setActiveSection(section);
      // Clear the param after reading
      setSearchParams({}, { replace: true });
    }
  }, []);

  useEffect(() => {
    const verifyAccess = async () => {
      try {
        const hasAccess = await checkAdminAccess();
        if (!hasAccess) {
          toast.error("Access denied. You don't have admin privileges.");
          navigate("/");
          return;
        }
      } catch (error) {
        console.error("Error checking admin access:", error);
        toast.error("Failed to verify admin access");
        navigate("/");
      } finally {
        setLoading(false);
      }
    };

    verifyAccess();
  }, [navigate]);

  // Show push notification prompt for admins
  const showPushPrompt = isSupported && permission === 'default' && !loading;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#060b14] text-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-slate-400">Verifying access...</p>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return <EnhancedDashboard onNavigateSection={setActiveSection} />;
      case "online-payments":
      case "payments":
        return <PaymentManagement />;
      case "orders":
        return <OrderManagement />;
      case "payment-tests":
        return <PaymentOperations />;
      case "payment-health":
        return <PaymentOperations defaultTab="health" />;
      case "payment-incidents":
        return <PaymentOperations defaultTab="incidents" />;
      case "products":
        return <ProductsHub defaultTab="products" />;
      case "page-descriptions":
        return <ProductsHub defaultTab="descriptions" />;
      case "product-management":
      case "game-pricing":
        return <ProductManagement />;
      case "banners":
        return <BannerManager />;
      case "notifications":
        return <NotificationsManager />;
      case "add-product":
        return <AddProduct />;
      case "edit-product":
        return <EditProduct />;
      case "users":
        return <UserData />;
      case "activity":
        return <SystemHealthHub defaultTab="activity" />;
      case "supabase-limits":
        return <DatabaseHub defaultTab="limits" />;
      case "product-update":
        return <DynamicProductManager />;
      case "categories":
        return <CategoryManager />;
      case "offers":
        return <OffersCouponsHub defaultTab="offers" />;
      case "coupon-rules":
        return <OffersCouponsHub defaultTab="coupons" />;
      case "vouchers":
        return <VoucherInventory />;
      case "ml-monitoring":
        return <UGMlbbDashboard />;
      case "admin-app":
        return <AdminAppDownload />;
      case "milestones":
        return <ReferralsRewardsHub defaultTab="milestones" />;
      case "referrals":
        return <ReferralsRewardsHub defaultTab="referrals" />;
      case "service-status":
        return <ServiceStatus />;
      case "tickets":
        return <TicketManager />;
      case "announcements":
        return <AnnouncementManager />;
      case "user-analytics":
        return <UserAnalytics />;
      case "maintenance-log":
        return <SystemHealthHub defaultTab="maintenance" />;
      case "system-health":
        return <SystemHealthHub defaultTab="overview" />;
      case "db-management":
        return <DatabaseHub defaultTab="tables" />;
      case "profit-calculator":
        return <ProfitCalculator />;
      default:
        return <EnhancedDashboard />;
    }
  };

  return (
    <AdminLayout activeSection={activeSection} onSectionChange={setActiveSection}>
      {/* Push notification prompt banner */}
      {showPushPrompt && (
        <div className="mb-4 p-3 rounded-lg bg-primary/10 border border-primary/20 flex items-center gap-3 flex-wrap">
          <Bell className="h-5 w-5 text-primary shrink-0" />
          <p className="text-sm text-foreground flex-1">Enable push notifications to get instant alerts for new orders and credit requests.</p>
          <Button size="sm" onClick={requestAndSubscribe} className="shrink-0">
            Enable Notifications
          </Button>
        </div>
      )}
      <PaymentIncidentBanner onOpen={() => setActiveSection("payment-incidents")} />
      {renderContent()}
    </AdminLayout>
  );
};

export default AdminPanel;
