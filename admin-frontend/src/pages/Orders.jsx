import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  FiClipboard,
  FiRefreshCw,
  FiDownload,
  FiFilter,
  FiEye,
  FiUser,
  FiTruck,
  FiCreditCard,
  FiCalendar,
  FiEdit3,
  FiSave,
  FiX,
  FiCheckCircle,
  FiCheck,
  FiInfo,
  FiRotateCcw,
  FiTrash2,
  FiMapPin,
  FiMail,
  FiPhone,
  FiDollarSign,
  FiBox,
  FiFileText
} from "react-icons/fi";
import "../styles/pages/Orders.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

const Orders = () => {

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState({});

  // Advanced Filters State
  const [filters, setFilters] = useState({
    dateFrom: "",
    dateTo: "",
    priceMin: "",
    priceMax: "",
    status: "all",
    category: "all",
    paymentMethod: "all",
    placeDateFrom: "",
    placeDateTo: "",
    deliveredDateFrom: "",
    deliveredDateTo: "",
    search: ""
  });


  useEffect(() => {
    fetchOrders();
  }, []);

  /* FETCH ORDERS*/

  const fetchOrders = async () => {
    try {

      setLoading(true);

      const { data } = await axios.get(
        `${API_URL}/api/orders`
      );

      setOrders(Array.isArray(data) ? data : []);

    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch orders");
    } finally {
      setLoading(false);

    }
  };

  /*  HELPERS */

  const getOrderId = (order) => order?._id || order?.id || "";

  const generateInvoice = (order) => {
    if (!order) return;
    const doc = new jsPDF();
    const orderId = getOrderId(order);
    const date = new Date(order?.createdAt || Date.now()).toLocaleDateString();

    // Header
    doc.setFontSize(22);
    doc.setTextColor(40, 40, 40);
    doc.text("INVOICE", 14, 22);

    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Order ID: ${orderId}`, 14, 30);
    doc.text(`Date: ${date}`, 14, 35);
    doc.text(`Status: ${(order?.status || 'Pending').toUpperCase()}`, 14, 40);

    // Customer Info
    doc.setFontSize(12);
    doc.setTextColor(40, 40, 40);
    doc.text("Billed To:", 14, 55);
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Name: ${order?.customerName || 'Customer'}`, 14, 62);
    doc.text(`Phone: ${order?.customerPhone || 'N/A'}`, 14, 67);
    doc.text(`Address: ${order?.shippingAddress?.address || ''}, ${order?.shippingAddress?.city || ''}`, 14, 72);
    doc.text(`${order?.shippingAddress?.state || ''} - ${order?.shippingAddress?.zipCode || order?.shippingAddress?.zip || ''}`, 14, 77);

    // Table Data
    const tableColumn = ["Item", "Price", "Quantity", "Total"];
    const tableRows = [];

    (order?.items || []).forEach(item => {
      const price = Number(item.price || 0);
      const qty = Number(item.quantity || 1);
      const itemTotal = (price * qty).toFixed(2);
      tableRows.push([
        item.name || "Item",
        `Rs. ${price}`,
        qty,
        `Rs. ${itemTotal}`
      ]);
    });

    autoTable(doc, {
      startY: 85,
      head: [tableColumn],
      body: tableRows,
      theme: 'striped',
      headStyles: { fillColor: [16, 185, 129] },
      styles: { fontSize: 10, cellPadding: 4, valign: 'middle' }
    });

    const finalY = doc.lastAutoTable.finalY || 85;
    doc.setFontSize(12);
    doc.setTextColor(40, 40, 40);
    doc.text(`Total Amount: Rs. ${getTotal(order)}`, 140, finalY + 10);

    doc.save(`Invoice_${orderId}.pdf`);
  };

  const getPaymentMethod = (order) =>
    order?.paymentMethod ||
    order?.payment?.method ||
    "cod";

  const getTotal = (order) =>
    Number(order?.totalAmount || 0).toFixed(2);

  /*  UPDATE STATUS */

  const handleStatusUpdate = async (orderId) => {

    const status = selectedStatus[orderId];

    if (!status) return;

    try {

      await axios.patch(
        `${API_URL}/api/orders/${orderId}/status`,
        { status }
      );

      setOrders((prev) =>
        prev.map((o) =>
          getOrderId(o) === orderId ? { ...o, status } : o
        )
      );

      toast.success("Status updated");

    } catch (error) {

      console.error(error);
      toast.error("Update failed");

    }
  };


  /*  DELETE ORDER  */

  const handleDelete = async (orderId) => {

    if (!window.confirm("Delete this order?")) return;

    try {

      await axios.delete(
        `${API_URL}/api/orders/${orderId}`
      );

      setOrders((prev) =>
        prev.filter((o) => getOrderId(o) !== orderId)
      );

      setExpandedOrder(null);
      toast.success("Order deleted");

    } catch (error) {

      console.error(error);
      toast.error("Delete failed");

    }
  };

  /* FILTER HANDLERS */
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleClearFilters = () => {
    setFilters({
      status: "all",
      category: "all",
      paymentMethod: "all",
      placeDateFrom: "",
      placeDateTo: "",
      deliveredDateFrom: "",
      deliveredDateTo: "",
      search: ""
    });
  };

  const handleOpenModal = (orderId) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  // Prevent scroll when modal is open
  useEffect(() => {
    if (expandedOrder) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [expandedOrder]);

  /*  FILTER  */

  const filteredOrders = orders.filter((order) => {
    // Search filter
    if (filters.search) {
      const q = filters.search.toLowerCase();
      const match = (order.customerName && order.customerName.toLowerCase().includes(q)) ||
                    (order.customerEmail && order.customerEmail.toLowerCase().includes(q)) ||
                    (getOrderId(order).toLowerCase().includes(q));
      if (!match) return false;
    }
    // Status filter
    if (filters.status !== "all" && order?.status !== filters.status) return false;

    // Payment method filter
    if (filters.paymentMethod !== "all" && getPaymentMethod(order).toLowerCase() !== filters.paymentMethod.toLowerCase()) return false;

    // Place Date range filter (createdAt)
    if (filters.placeDateFrom) {
      const orderDate = new Date(order?.createdAt);
      const filterDate = new Date(filters.placeDateFrom);
      if (orderDate < filterDate) return false;
    }
    if (filters.placeDateTo) {
      const orderDate = new Date(order?.createdAt);
      const filterDate = new Date(filters.placeDateTo);
      filterDate.setHours(23, 59, 59, 999);
      if (orderDate > filterDate) return false;
    }

    // Delivered Date range filter
    if (filters.deliveredDateFrom || filters.deliveredDateTo) {
      if (order?.status !== 'delivered') return false;
      const delDate = order?.deliveredAt ? new Date(order.deliveredAt) : (order?.updatedAt ? new Date(order.updatedAt) : null);
      if (!delDate) return false;

      if (filters.deliveredDateFrom) {
        if (delDate < new Date(filters.deliveredDateFrom)) return false;
      }
      if (filters.deliveredDateTo) {
        const filterDate = new Date(filters.deliveredDateTo);
        filterDate.setHours(23, 59, 59, 999);
        if (delDate > filterDate) return false;
      }
    }

    // Price range filter
    const total = Number(getTotal(order));
    if (filters.priceMin && total < Number(filters.priceMin)) return false;
    if (filters.priceMax && total > Number(filters.priceMax)) return false;

    // Category filter (check items in order)
    if (filters.category !== "all") {
      const hasCategory = order?.items?.some(item => item?.category?.toLowerCase() === filters.category.toLowerCase());
      if (!hasCategory) return false;
    }

    return true;
  });

  const currentOrder = orders.find(
    (o) => getOrderId(o) === expandedOrder
  );

  const statusColors = {
    pending: "#ff9800",
    processing: "#2196f3",
    shipped: "#673ab7",
    delivered: "#4caf50",
    cancelled: "#f44336",
    returned: "#795548",
  };

  if (loading) {
    return (
      <div className="orders-management-container">
        <h1>Orders Management</h1>
        <p>Loading...</p>
      </div>
    );
  }

  return (

    <div className="orders-management-container">

      {/* HEADER */}

      <div className="orders-header">
        <h1><FiClipboard className="title-icon" /> Orders Management</h1>
        <button onClick={fetchOrders} className="btn-refresh">
          <FiRefreshCw /> Refresh
        </button>
      </div>

      {/* FILTER */}

      {/* SINGLE LINE FILTER BAR */}
      <div className="filter-bar-advanced">
        <div className="filter-row-top">
          <div className="filter-item-box">
             <label>Search Customer</label>
             <input
               type="text"
               placeholder="Name, Email, or Order ID..."
               name="search"
               className="minimal-input-search"
               value={filters.search}
               onChange={(e) => setFilters(p => ({ ...p, search: e.target.value }))}
             />
          </div>

          <div className="filter-item-box">
            <label>Status</label>
            <select name="status" value={filters.status} onChange={handleFilterChange} className="minimal-select">
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div className="filter-item-box">
             <label>Payment</label>
             <select name="paymentMethod" value={filters.paymentMethod} onChange={handleFilterChange} className="minimal-select">
                <option value="all">All Payments</option>
                <option value="cod">COD</option>
                <option value="online">Online</option>
             </select>
          </div>
          
          <button onClick={handleClearFilters} className="btn-clear-advanced">Clear All Filters</button>
        </div>

        <div className="filter-row-bottom">
           <div className="date-filter-group">
              <div className="date-field">
                 <label>Ordered From</label>
                 <input type="date" name="placeDateFrom" value={filters.placeDateFrom} onChange={handleFilterChange} className="minimal-input" />
              </div>
              <div className="date-field">
                 <label>Ordered To</label>
                 <input type="date" name="placeDateTo" value={filters.placeDateTo} onChange={handleFilterChange} className="minimal-input" />
              </div>
           </div>

           <div className="date-filter-group secondary">
              <div className="date-field">
                 <label>Delivered From</label>
                 <input type="date" name="deliveredDateFrom" value={filters.deliveredDateFrom} onChange={handleFilterChange} className="minimal-input" />
              </div>
              <div className="date-field">
                 <label>Delivered To</label>
                 <input type="date" name="deliveredDateTo" value={filters.deliveredDateTo} onChange={handleFilterChange} className="minimal-input" />
              </div>
           </div>
           
           <span className="results-badge">{filteredOrders.length} Orders Matches</span>
        </div>
      </div>

      {/* TABLE */}

      {filteredOrders.length === 0 ? (
        <p className="no-orders">No orders found</p>
      ) : (
        <div className="orders-table-container">
          <table className="orders-table">
            <thead>
              <tr>
                <th>ID</th>
                <th><FiUser /> Customer</th>
                <th><FiMail /> Email</th>
                <th><FiDollarSign /> Amount</th>
                <th>Status</th>
                <th><FiCreditCard /> Payment</th>
                <th><FiCalendar /> Ordered</th>
                <th><FiCheckCircle /> Delivered</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => {
                const orderId = getOrderId(order);
                return (
                  <tr key={orderId}>
                    <td>{orderId.slice(-6).toUpperCase()}</td>
                    <td>{order?.customerName || "-"}</td>
                    <td>{order?.customerEmail || "-"}</td>
                    <td>₹ {getTotal(order)}</td>
                    <td>
                      <span className="status-badge" style={{ backgroundColor: statusColors[order?.status] || "#999" }}>
                        {order?.status}
                      </span>
                    </td>
                    <td>{getPaymentMethod(order).toUpperCase()}</td>
                    <td>{order?.createdAt ? new Date(order.createdAt).toLocaleDateString() : "-"}</td>
                    <td>
                      {order?.status === 'delivered' && (order?.deliveredAt || order?.updatedAt) ? (
                        <span style={{ color: '#166534', fontWeight: '800' }}>
                          {new Date(order.deliveredAt || order.updatedAt).toLocaleDateString()}
                        </span>
                      ) : (
                        <span style={{ color: '#888' }}>-</span>
                      )}
                    </td>
                    <td>
                      <button onClick={() => handleOpenModal(orderId)} className="btn-view">
                        <FiEye /> View
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* MODAL */}      {currentOrder && (
        <div className="order-details-modal">
          <div className="modal-content">
            <div className="modal-header-nav">
              <div className="id-stack">
                 <span className="id-sub">ORDER ID</span>
                 <h2>{getOrderId(currentOrder)}</h2>
              </div>
              <div className="modal-header-actions">
                <button className="btn-download-pdf" onClick={() => generateInvoice(currentOrder)}>
                  <FiDownload /> Download
                </button>
                <button className="btn-close-modal-top" onClick={() => setExpandedOrder(null)}>
                  <FiX size={20} />
                </button>
              </div>
            </div>

            <div className="modal-body invoice-style">
              {/* INVOICE HEADER ROW */}
              <div className="invoice-header-info">
                <div className="invoice-title-box">
                  <h1>INVOICE</h1>
                  <p className="invoice-id">Order ID: {currentOrder?._id || currentOrder?.id}</p>
                  <p className="invoice-date">Date: {currentOrder?.createdAt ? new Date(currentOrder.createdAt).toLocaleDateString() : 'N/A'}</p>
                </div>
                <div className="invoice-status-box">
                  <span className={`status-badge-invoice ${currentOrder?.status?.toLowerCase()}`}>
                    {currentOrder?.status?.toUpperCase()}
                  </span>
                </div>
              </div>

              {/* BILLING & SHIPPING ROW */}
              <div className="invoice-addresses">
                <div className="address-column">
                  <h3>Billed To:</h3>
                  <p className="addr-name">{currentOrder?.customerName}</p>
                  <p>{currentOrder?.customerEmail}</p>
                  <p>{currentOrder?.customerPhone}</p>
                </div>
                <div className="address-column">
                  <h3>Shipped To:</h3>
                  <p className="addr-address">{currentOrder?.shippingAddress?.address}</p>
                  <p>{currentOrder?.shippingAddress?.city}, {currentOrder?.shippingAddress?.state}</p>
                  <p>{currentOrder?.shippingAddress?.zipCode}</p>
                </div>
              </div>

              {/* ITEMS TABLE */}
              <div className="invoice-table-container">
                <table className="invoice-table">
                  <thead>
                    <tr>
                      <th>ITEM</th>
                      <th className="text-right">PRICE</th>
                      <th className="text-center">QUANTITY</th>
                      <th className="text-right">TOTAL</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(currentOrder?.items || []).map((item, i) => (
                      <tr key={i}>
                        <td className="item-name-cell">
                          <div className="item-cell-content">
                            <img 
                              src={item?.image || item?.productImage || "https://via.placeholder.com/50"} 
                              alt={item?.name} 
                              className="invoice-item-img" 
                            />
                            <span>{item?.name}</span>
                          </div>
                        </td>
                        <td className="text-right">₹ {Number(item?.price || 0).toLocaleString()}</td>
                        <td className="text-center">{item?.quantity}</td>
                        <td className="text-right">₹ {(Number(item?.price || 0) * Number(item?.quantity || 1)).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* INVOICE SUMMARY FOOTER */}
              <div className="invoice-summary-footer">
                <div className="payment-info">
                  <p><strong>Payment Mode:</strong> {getPaymentMethod(currentOrder)}</p>
                  <p className="invoice-thankyou">Thank you for your business!</p>
                </div>
                <div className="totals-box">
                  <div className="total-row">
                    <span>Subtotal:</span>
                    <span>₹ {getTotal(currentOrder)}</span>
                  </div>
                  <div className="total-row grand-total">
                    <span>Grand Total:</span>
                    <span>₹ {getTotal(currentOrder)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="status-footer-bar-modern">
               <div className="status-selector-box">
                  <label>Update Status:</label>
                  <select
                    value={selectedStatus[getOrderId(currentOrder)] || currentOrder?.status}
                    onChange={(e) => setSelectedStatus({ ...selectedStatus, [getOrderId(currentOrder)]: e.target.value })}
                  >
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="returned">Returned</option>
                  </select>
                  <button className="btn-update-modern" onClick={() => handleStatusUpdate(getOrderId(currentOrder))}>Update</button>
               </div>
               <button className="btn-delete-modern" onClick={() => handleDelete(getOrderId(currentOrder))}><FiTrash2 /> Delete Order</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;