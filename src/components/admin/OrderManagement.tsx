import { useEffect, useState, useMemo, useCallback } from "react";
import { fetchAllOrders, confirmOrder, cancelOrder, OrderFilters } from "@/lib/adminApi";
import { Order } from "@/lib/orderApi";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CheckCircle, XCircle, Eye, RefreshCw, Filter, Search, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { OrderProductDetails } from "./OrderProductDetails";
import { resolveOrderCostRate } from "@/lib/orderCalculationService";

export const OrderManagement = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedOrderCostRate, setSelectedOrderCostRate] = useState<number | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [adminRemarks, setAdminRemarks] = useState("");
  const [cancellationReason, setCancellationReason] = useState("");
  const [processing, setProcessing] = useState(false);
  
  // Filters
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  // Search
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery), 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch / snapshot exact package cost rate from Product Management for selected order
  useEffect(() => {
    if (!selectedOrder) {
      setSelectedOrderCostRate(null);
      return;
    }
    let isMounted = true;
    resolveOrderCostRate(selectedOrder).then((rate) => {
      if (isMounted) setSelectedOrderCostRate(rate);
    }).catch(() => {
      if (isMounted) setSelectedOrderCostRate(null);
    });
    return () => {
      isMounted = false;
    };
  }, [selectedOrder]);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const filters: OrderFilters = {};
      if (statusFilter !== "all") {
        filters.status = statusFilter as any;
      }
      if (categoryFilter !== "all") {
        filters.category = categoryFilter as any;
      }
      
      const data = await fetchAllOrders(filters);
      setOrders(data);
    } catch (error) {
      console.error("Error loading orders:", error);
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  // Client-side filtered orders based on search
  const filteredOrders = useMemo(() => {
    if (!debouncedSearch.trim()) return orders;
    const q = debouncedSearch.toLowerCase().trim();
    return orders.filter((order) => {
      const orderNumber = (order.order_number || "").toLowerCase();
      const productName = (order.product_name || "").toLowerCase();
      const packageName = (order.package_name || "").toLowerCase();
      const userName = (order.user_name || "").toLowerCase();
      const userEmail = (order.user_email || "").toLowerCase();
      const price = String(order.price || "");
      const status = (order.status || "").toLowerCase();
      const date = new Date(order.created_at).toLocaleDateString().toLowerCase();
      const category = (order.product_category || "").toLowerCase();

      return (
        orderNumber.includes(q) ||
        productName.includes(q) ||
        packageName.includes(q) ||
        userName.includes(q) ||
        userEmail.includes(q) ||
        price.includes(q) ||
        status.includes(q) ||
        date.includes(q) ||
        category.includes(q)
      );
    });
  }, [orders, debouncedSearch]);

  useEffect(() => {
    loadOrders();

    const channel = supabase
      .channel("admin-orders")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "product_orders",
        },
        () => {
          loadOrders();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [statusFilter, categoryFilter]);

  const handleConfirmOrder = async () => {
    if (!selectedOrder) return;
    
    setProcessing(true);
    try {
      await confirmOrder(selectedOrder.id, adminRemarks || undefined);
      toast.success("Order confirmed successfully");
      setShowConfirmModal(false);
      setAdminRemarks("");
      loadOrders();
    } catch (error: any) {
      console.error("Error confirming order:", error);
      toast.error(error.message || "Failed to confirm order");
    } finally {
      setProcessing(false);
    }
  };

  const handleMarkCompleted = async (order: Order) => {
    setProcessing(true);
    try {
      const { error } = await supabase
        .from("product_orders")
        .update({
          status: "completed",
          completed_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", order.id);

      if (error) throw error;

      toast.success(`Order #${order.order_number} changed to Completed! Now live on Ticker.`);

      // Dispatch local event for immediate real-time scroll bar update
      window.dispatchEvent(
        new CustomEvent("baba:order_completed", {
          detail: {
            id: `po-${order.id}`,
            customerName: order.user_name,
            userEmail: order.user_email,
            productName: order.product_name,
            packageName: order.package_name,
            amount: order.price,
            price: order.price,
          },
        })
      );

      loadOrders();
      if (showDetailsModal) setShowDetailsModal(false);
    } catch (error: any) {
      console.error("Error marking order as completed:", error);
      toast.error(error.message || "Failed to mark order as completed");
    } finally {
      setProcessing(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!selectedOrder || !cancellationReason.trim()) {
      toast.error("Cancellation reason is required");
      return;
    }
    
    setProcessing(true);
    try {
      await cancelOrder(selectedOrder.id, cancellationReason);
      toast.success("Order canceled successfully");
      setShowCancelModal(false);
      setCancellationReason("");
      loadOrders();
    } catch (error: any) {
      console.error("Error canceling order:", error);
      toast.error(error.message || "Failed to cancel order");
    } finally {
      setProcessing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: "default" | "secondary" | "destructive" | "outline", className: string }> = {
      pending: { variant: "outline", className: "border-yellow-500 text-yellow-600" },
      confirmed: { variant: "default", className: "bg-green-500" },
      canceled: { variant: "destructive", className: "" },
      processing: { variant: "secondary", className: "bg-blue-500 text-white" },
      completed: { variant: "default", className: "bg-green-600" },
    };
    
    const config = variants[status] || variants.pending;
    return (
      <Badge variant={config.variant} className={config.className}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Order Management</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Manage all product orders from users
              </p>
            </div>
            <Button onClick={loadOrders} disabled={loading} variant="outline" size="sm">
              <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Search Bar */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by order ID, product, user, email, price, status, date..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-10"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-4 mb-4">
            <div className="flex-1 min-w-[150px]">
              <Label className="text-xs">Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="canceled">Canceled</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 min-w-[150px]">
              <Label className="text-xs">Category</Label>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Products</SelectItem>
                  <SelectItem value="freefire">Free Fire</SelectItem>
                  <SelectItem value="tiktok">TikTok</SelectItem>
                  <SelectItem value="netflix">Netflix</SelectItem>
                  <SelectItem value="garena">Garena</SelectItem>
                  <SelectItem value="youtube">YouTube</SelectItem>
                  <SelectItem value="smilecoin">Smile Coin</SelectItem>
                  <SelectItem value="chatgpt">ChatGPT</SelectItem>
                  <SelectItem value="unipin">Unipin</SelectItem>
                  <SelectItem value="mobile_legends">Mobile Legends</SelectItem>
                  <SelectItem value="roblox">Roblox</SelectItem>
                  <SelectItem value="pubg">PUBG</SelectItem>
                  <SelectItem value="design">Design Services</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Result count */}
          {debouncedSearch && (
            <p className="text-xs text-muted-foreground mb-2">
              Showing {filteredOrders.length} of {orders.length} orders
            </p>
          )}

          {/* Orders Table */}
          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      <RefreshCw className="animate-spin h-6 w-6 mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">Loading orders...</p>
                    </TableCell>
                  </TableRow>
                ) : filteredOrders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      {debouncedSearch ? `No orders matching "${debouncedSearch}"` : "No orders found"}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-mono text-sm">{order.order_number}</TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{order.product_name}</p>
                          <p className="text-xs text-muted-foreground">{order.package_name}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="text-sm">{order.user_name || "Unknown"}</p>
                          <p className="text-xs text-muted-foreground">{order.user_email}</p>
                        </div>
                      </TableCell>
                      <TableCell className="font-semibold">₹{order.price}</TableCell>
                      <TableCell>{getStatusBadge(order.status)}</TableCell>
                      <TableCell className="text-sm">
                        {new Date(order.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2.5 sm:gap-3 flex-wrap">
                          {/* 1. View action: subtle icon/text button */}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedOrder(order);
                              setShowDetailsModal(true);
                            }}
                            className="h-8 px-2.5 rounded-[9px] border-border/60 bg-muted/25 hover:bg-muted text-xs font-medium text-foreground transition-colors shadow-2xs"
                            title="View order details"
                          >
                            <Eye className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
                            View
                          </Button>

                          {/* 2. Cancel action: red button */}
                          {order.status !== "completed" && order.status !== "canceled" && (
                            <Button
                              size="sm"
                              variant="destructive"
                              className="h-8 px-2.5 rounded-[9px] bg-red-600 hover:bg-red-700 text-white text-xs font-medium transition-colors shadow-2xs"
                              disabled={processing}
                              onClick={() => {
                                setSelectedOrder(order);
                                setShowCancelModal(true);
                              }}
                              title="Cancel order and refund credits"
                            >
                              <XCircle className="h-3.5 w-3.5 mr-1.5" />
                              Cancel
                            </Button>
                          )}

                          {/* 3. Complete action: green button */}
                          {order.status !== "completed" && order.status !== "canceled" && (
                            <Button
                              size="sm"
                              variant="success"
                              className="h-8 px-2.5 rounded-[9px] !bg-emerald-600 hover:!bg-emerald-700 !text-white text-xs font-semibold transition-colors shadow-2xs !border-0"
                              disabled={processing}
                              onClick={() => handleMarkCompleted(order)}
                              title="Mark Completed (Streams real customer & product to Live Order Scroll Bar)"
                            >
                              <CheckCircle className="h-3.5 w-3.5 mr-1.5 !text-white" />
                              Complete
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Order Details Modal */}
      <Dialog open={showDetailsModal} onOpenChange={setShowDetailsModal}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
            <DialogDescription>View complete order information</DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">Order Number</Label>
                  <p className="font-mono">{selectedOrder.order_number}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Status</Label>
                  <div className="mt-1">{getStatusBadge(selectedOrder.status)}</div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Product</Label>
                  <p>{selectedOrder.product_name}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Package</Label>
                  <p>{selectedOrder.package_name}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Total Items</Label>
                  <p>{selectedOrder.quantity?.toLocaleString()}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Total Price (Sales Revenue)</Label>
                  <p className="font-semibold text-white">₹{selectedOrder.price?.toLocaleString()}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Package Cost Rate</Label>
                  <p className="font-semibold text-slate-300">
                    {selectedOrderCostRate !== null
                      ? `₹${selectedOrderCostRate.toLocaleString()}`
                      : "Fetching from Product Mgmt..."}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Order Margin</Label>
                  <p
                    className={`font-semibold ${
                      selectedOrderCostRate !== null && selectedOrder.price - selectedOrderCostRate < 0
                        ? "text-amber-400"
                        : "text-emerald-400"
                    }`}
                  >
                    {selectedOrderCostRate !== null
                      ? `₹${(selectedOrder.price - selectedOrderCostRate).toLocaleString()}`
                      : "Calculating..."}
                  </p>
                </div>
                {(selectedOrder.product_details as any)?.purchase_quantity > 1 && (
                  <>
                    <div>
                      <Label className="text-xs text-muted-foreground">Purchase Qty</Label>
                      <p className="text-primary font-semibold">{(selectedOrder.product_details as any)?.purchase_quantity}×</p>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Unit Price</Label>
                      <p>₹{(selectedOrder.product_details as any)?.unit_price?.toLocaleString()}</p>
                    </div>
                  </>
                )}
                <div>
                  <Label className="text-xs text-muted-foreground">User Name</Label>
                  <p>{selectedOrder.user_name || "N/A"}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">User Email</Label>
                  <p>{selectedOrder.user_email}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Created At</Label>
                  <p>{new Date(selectedOrder.created_at).toLocaleString()}</p>
                </div>
                {selectedOrder.confirmed_at && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Confirmed At</Label>
                    <p>{new Date(selectedOrder.confirmed_at).toLocaleString()}</p>
                  </div>
                )}
              </div>
              
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Product Details</Label>
                <OrderProductDetails order={selectedOrder} />
              </div>

              {selectedOrder.admin_remarks && (
                <div>
                  <Label className="text-xs text-muted-foreground">Admin Remarks</Label>
                  <p className="mt-1 p-3 bg-muted rounded text-sm">{selectedOrder.admin_remarks}</p>
                </div>
              )}

              {selectedOrder.cancellation_reason && (
                <div>
                  <Label className="text-xs text-muted-foreground">Cancellation Reason</Label>
                  <p className="mt-1 p-3 bg-destructive/10 rounded text-sm">{selectedOrder.cancellation_reason}</p>
                </div>
              )}

              {/* Order Status Action in Modal */}
              <div className="flex items-center justify-between pt-3 border-t">
                <div>
                  <span className="text-xs text-muted-foreground">Order Status: </span>
                  <span className="font-semibold text-xs text-foreground uppercase">{selectedOrder.status}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  {selectedOrder.status !== "completed" && selectedOrder.status !== "canceled" && (
                    <>
                      <Button
                        size="sm"
                        variant="destructive"
                        className="h-8 px-3 rounded-[9px] bg-red-600 hover:bg-red-700 text-white font-medium text-xs transition-colors shadow-2xs"
                        disabled={processing}
                        onClick={() => {
                          setShowDetailsModal(false);
                          setShowCancelModal(true);
                        }}
                      >
                        <XCircle className="h-3.5 w-3.5 mr-1.5" />
                        Cancel Order
                      </Button>
                      <Button
                        size="sm"
                        variant="success"
                        className="h-8 px-3 rounded-[9px] !bg-emerald-600 hover:!bg-emerald-700 !text-white font-semibold text-xs transition-colors shadow-2xs !border-0"
                        disabled={processing}
                        onClick={() => handleMarkCompleted(selectedOrder)}
                      >
                        <CheckCircle className="h-3.5 w-3.5 mr-1.5 !text-white" />
                        Complete Order
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Confirm Order Modal */}
      <Dialog open={showConfirmModal} onOpenChange={setShowConfirmModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Order</DialogTitle>
            <DialogDescription>
              This will deduct ₹{selectedOrder?.price} from the user's balance
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="remarks">Admin Remarks (Optional)</Label>
              <Textarea
                id="remarks"
                value={adminRemarks}
                onChange={(e) => setAdminRemarks(e.target.value)}
                placeholder="Add any remarks about this order..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfirmModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleConfirmOrder} disabled={processing}>
              {processing ? "Processing..." : "Confirm Order"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Order Modal */}
      <Dialog open={showCancelModal} onOpenChange={setShowCancelModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Order</DialogTitle>
            <DialogDescription>
              Please provide a reason for canceling this order
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="reason">Cancellation Reason *</Label>
              <Textarea
                id="reason"
                value={cancellationReason}
                onChange={(e) => setCancellationReason(e.target.value)}
                placeholder="Explain why this order is being canceled..."
                rows={3}
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCancelModal(false)}>
              Back
            </Button>
            <Button
              variant="destructive"
              onClick={handleCancelOrder}
              disabled={processing || !cancellationReason.trim()}
            >
              {processing ? "Processing..." : "Cancel Order"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
