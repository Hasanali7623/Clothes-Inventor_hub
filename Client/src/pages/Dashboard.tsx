import React, { useEffect, useState } from "react";
import {
  Package,
  Folder,
  Tag,
  DollarSign,
  FileText,
  TrendingUp,
  AlertTriangle,
  Eye,
  Shirt,
  Plus,
  ShoppingBag,
  Minus,
  Trash,
  Save,
  Printer,
  Scan,
  X,
  Download,
  RotateCcw,
  Filter,
  Search,
  Trash2,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";
import { useInventory } from "../context/InventoryContext";
import { useModal } from "../context/ModalContext";
import StatCard from "../components/dashboard/StatCard";
import { format } from "date-fns";
import invoiceService from "../functions/invoice";
import invoiceDraftService from "../functions/invoiceDraft";
import CategoryService from "../functions/category";
import ProductService from "../functions/product";
import { API_URL } from "../config/config";
import Toast from '../components/common/Toast';
import '../styles/Modal.css';
import '../styles/Dashboard.css';

interface BillingItem {
  id: string;
  productId: string;
  variantId: string;
  productName: string;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;
  total: number;
  barcode: string;
  stock_qty: number;
}

interface InvoiceDraft {
  id: string;
  draftNumber: string;
  customerName: string;
  customerPhone: string;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentMode: string;
  status: 'draft' | 'saved';
  createdAt: string;
  items?: any[];
}

const Dashboard: React.FC = () => {
  const { state } = useInventory();
  const [currentTime, setCurrentTime] = useState(new Date());
  const { setTriggerNewInvoice, triggerNewInvoice } = useModal();

  useEffect(() => {
    if (triggerNewInvoice) {
      handleNewInvoice();
      if (setTriggerNewInvoice) setTriggerNewInvoice(false);
    }
  }, [triggerNewInvoice, setTriggerNewInvoice]);
  const [searchBarcode, setSearchBarcode] = useState("");
  const [product, setProduct] = useState<any>(null);
  const [allProducts, setAllProducts] = useState<any>([]);
  const [searchProduct, setSearchProduct] = useState("");
  const [allCustomers, setAllCustomers] = useState<any>([]);
  const [allInvoices, setAllInvoices] = useState<any[]>([]);
  const [customerToggle, setCustomerToggle] = useState<any>(false)
  const [customerSearch, setCustomerSearch] = useState<any>("")
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info', text: string, details?: any } | null>(null);
  
  // Billing state
  const [billingItems, setBillingItems] = useState<BillingItem[]>([]);
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    phone: '',
    gst: false,
    discountPercentage: 0,
  });
  const [paymentDetails, setPaymentDetails] = useState({
    paymentMethod: '',
    subtotal: 0,
    discount: 0,
    gst: 0,
    total: 0,
  });

  // Drafts state
  const [invoiceDrafts, setInvoiceDrafts] = useState<InvoiceDraft[]>([]);
  const [showDraftsModal, setShowDraftsModal] = useState(false);
  const [selectedDraft, setSelectedDraft] = useState<InvoiceDraft | null>(null);

  const [activeTab, setActiveTab] = useState<'analytics' | 'pos'>('analytics');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab');
    if (tab === 'pos') {
      setActiveTab('pos');
    } else if (tab === 'analytics') {
      setActiveTab('analytics');
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Calculate totals whenever billing items or customer info changes
  useEffect(() => {
    calculateTotals();
  }, [billingItems, customerInfo]);

  const calculateTotals = () => {
    const subtotal = billingItems.reduce((sum, item) => sum + item.total, 0);
    const discount = (subtotal * customerInfo.discountPercentage) / 100;
    const gst = customerInfo.gst ? ((subtotal - discount) * 18) / 100 : 0;
    const total = subtotal - discount + gst;
    
    setPaymentDetails(prev => ({
      ...prev,
      subtotal,
      discount,
      gst,
      total,
    }));
  };

  const showMessage = (type: 'success' | 'error' | 'info', text: string, details?: any) => {
    setMessage({ type, text, details });
    setTimeout(() => setMessage(null), 5000); // Show for 5 seconds
  };

  const getAllDrafts = async () => {
    try {
      const response = await invoiceDraftService.getAllInvoiceDrafts();
      if (response.data && response.data.length > 0) {
        // Draft data available
      }
      setInvoiceDrafts(response.data || []);
    } catch (error) {
      // Error fetching drafts
    }
  };

  const handleDraftsButtonClick = () => {
    setShowDraftsModal(true);
  };

  const handleSaveDraft = async () => {
    if (billingItems.length === 0) {
      showMessage('error', 'No items in billing to save');
      return;
    }

    if (!paymentDetails.paymentMethod) {
      showMessage('error', 'Please select a payment method');
      return;
    }

    setLoading(true);
    try {
      const draftData: any = {
        subtotal: Number(paymentDetails.subtotal),
        discount: Number(paymentDetails.discount),
        tax: Number(paymentDetails.gst),
        total: Number(paymentDetails.total),
        paymentMode: paymentDetails.paymentMethod.toLowerCase() as 'cash' | 'card' | 'upi' | 'cheque' | 'bank',
        status: 'draft' as 'draft' | 'saved',
        items: billingItems.map(item => ({
          variantId: item.variantId,
          quantity: item.quantity,
          total: item.total,
        })),
      };

      if (customerInfo.name && customerInfo.name.trim() && customerInfo.phone && customerInfo.phone.trim()) {
        draftData.customerName = customerInfo.name.trim();
        draftData.customerPhone = customerInfo.phone.trim();
      }
      
      const response = await invoiceDraftService.createInvoiceDraft(draftData);
      
      showMessage('success', 'Invoice saved as draft successfully!', {
        draftNumber: response.data?.draft?.draftNumber || 'Draft-' + response.data?.draft?.id?.slice(0, 8),
        customerName: customerInfo.name || 'No Customer',
        total: paymentDetails.total,
        itemsCount: billingItems.length,
        paymentMode: paymentDetails.paymentMethod
      });
      handleNewInvoice();
      getAllDrafts();
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to save draft');
    } finally {
      setLoading(false);
    }
  };

  const handlePrintAndSave = async () => {
    if (billingItems.length === 0) {
      showMessage('error', 'No items in billing to save');
      return;
    }

    if (!paymentDetails.paymentMethod) {
      showMessage('error', 'Please select a payment method');
      return;
    }

    setLoading(true);
    try {
      const invoiceData: any = {
        subtotal: Number(paymentDetails.subtotal),
        discount: Number(paymentDetails.discount),
        tax: Number(paymentDetails.gst),
        total: Number(paymentDetails.total),
        paymentMode: paymentDetails.paymentMethod.toLowerCase() as 'cash' | 'card' | 'upi' | 'cheque' | 'bank',
        status: 'paid' as 'pending' | 'paid' | 'cancelled',
        items: billingItems.map(item => ({
          variantId: item.variantId,
          quantity: item.quantity,
          total: item.total,
        })),
      };

      if (customerInfo.name && customerInfo.name.trim() && customerInfo.phone && customerInfo.phone.trim()) {
        invoiceData.customerName = customerInfo.name.trim();
        invoiceData.customerPhone = customerInfo.phone.trim();
      }
      
      const response = await invoiceService.createInvoiceWithItems(invoiceData);
      
      const createdInvoice = {
        id: response.data?.invoice?.id,
        invoiceNumber: response.data?.invoice?.invoiceNumber || 'INV-' + response.data?.invoice?.id?.slice(0, 8),
        customerName: customerInfo.name || 'Walk-in Customer',
        customerPhone: customerInfo.phone || '',
        createdAt: new Date().toISOString(),
        subtotal: paymentDetails.subtotal,
        discount: paymentDetails.discount,
        tax: paymentDetails.gst,
        total: paymentDetails.total,
        paymentMode: paymentDetails.paymentMethod,
        status: 'paid',
        invoiceItems: billingItems.map(item => ({
          id: item.variantId,
          productName: item.productName,
          size: item.size,
          color: item.color,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          total: item.total,
        })),
      };
      
      printInvoice(createdInvoice);
      
      showMessage('success', 'Invoice created and printed successfully!', {
        invoiceNumber: createdInvoice.invoiceNumber,
        customerName: customerInfo.name || 'No Customer',
        total: paymentDetails.total,
        itemsCount: billingItems.length,
        paymentMode: paymentDetails.paymentMethod
      });
      handleNewInvoice();
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to create invoice');
    } finally {
      setLoading(false);
    }
  };

  const printInvoice = (invoice: any) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      showMessage('error', 'Please allow popups to print the invoice');
      return;
    }

    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice ${invoice.invoiceNumber}</title>
        <style>
          @media print {
            body { margin: 0; padding: 20px; }
            .no-print { display: none !important; }
          }
          body { 
            font-family: Arial, sans-serif; 
            margin: 20px; 
            line-height: 1.4;
            color: #333;
          }
          .header { 
            text-align: center; 
            margin-bottom: 30px; 
            border-bottom: 2px solid #333;
            padding-bottom: 20px;
          }
          .store-name {
            font-size: 24px;
            font-weight: bold;
            margin-bottom: 5px;
          }
          .invoice-title {
            font-size: 18px;
            margin-bottom: 10px;
          }
          .invoice-details { 
            margin-bottom: 20px; 
            display: flex;
            justify-content: space-between;
          }
          .invoice-info, .customer-info {
            flex: 1;
          }
          .items-table { 
            width: 100%; 
            border-collapse: collapse; 
            margin-bottom: 20px; 
            font-size: 12px;
          }
          .items-table th, .items-table td { 
            border: 1px solid #ddd; 
            padding: 8px; 
            text-align: left; 
          }
          .items-table th { 
            background-color: #f5f5f5; 
            font-weight: bold;
          }
          .totals { 
            text-align: right; 
            margin-top: 20px;
          }
          .total-line {
            margin: 5px 0;
            font-size: 14px;
          }
          .total-row { 
            font-weight: bold; 
            font-size: 16px; 
            border-top: 2px solid #333;
            padding-top: 10px;
            margin-top: 10px;
          }
          .footer {
            margin-top: 40px;
            text-align: center;
            font-size: 12px;
            color: #666;
          }
          .print-btn {
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 10px 20px;
            background: #007bff;
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-size: 14px;
          }
          .print-btn:hover {
            background: #0056b3;
          }
        </style>
      </head>
      <body>
        <button class="print-btn no-print" onclick="window.print()">Print Invoice</button>
        
        <div class="header">
          <div class="store-name">CLOTHING STORE</div>
          <div class="invoice-title">INVOICE</div>
        </div>
        
        <div class="invoice-details">
          <div class="invoice-info">
            <p><strong>Invoice Number:</strong> ${invoice.invoiceNumber}</p>
            <p><strong>Date:</strong> ${new Date(invoice.createdAt).toLocaleDateString()}</p>
            <p><strong>Time:</strong> ${new Date(invoice.createdAt).toLocaleTimeString()}</p>
            <p><strong>Payment Mode:</strong> ${invoice.paymentMode.toUpperCase()}</p>
          </div>
          <div class="customer-info">
            <p><strong>Customer:</strong> ${invoice.customerName}</p>
            ${invoice.customerPhone ? `<p><strong>Phone:</strong> ${invoice.customerPhone}</p>` : ''}
          </div>
        </div>

        <table class="items-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Size</th>
              <th>Color</th>
              <th>Qty</th>
              <th>Unit Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${invoice.invoiceItems.map((item: any) => `
              <tr>
                <td>${item.productName}</td>
                <td>${item.size}</td>
                <td>${item.color}</td>
                <td>${item.quantity}</td>
                <td>₹${item.unitPrice.toLocaleString()}</td>
                <td>₹${item.total.toLocaleString()}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>

        <div class="totals">
          <div class="total-line">
            <strong>Subtotal:</strong> ₹${invoice.subtotal.toLocaleString()}
          </div>
          ${invoice.discount > 0 ? `
            <div class="total-line">
              <strong>Discount:</strong> -₹${invoice.discount.toLocaleString()}
            </div>
          ` : ''}
          <div class="total-line">
            <strong>Tax (GST):</strong> ₹${invoice.tax.toLocaleString()}
          </div>
          <div class="total-line total-row">
            <strong>TOTAL:</strong> ₹${invoice.total.toLocaleString()}
          </div>
        </div>

        <div class="footer">
          <p>Thank you for your purchase!</p>
          <p>This is a computer generated invoice</p>
        </div>

        <script>
          window.onload = function() {
            // Auto-print after a short delay
            setTimeout(function() {
              window.print();
            }, 500);
            
            // Close window after printing
            window.onafterprint = function() {
              setTimeout(function() {
                window.close();
              }, 1000);
            };
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();
  };

  const handleConvertDraftToInvoice = async (draftId: string) => {
    if (!confirm('Are you sure you want to convert this draft to a final invoice? This will reduce stock and cannot be undone.')) {
      return;
    }
    
    // Find the draft details before converting
    const draftToConvert = invoiceDrafts.find(draft => draft.id === draftId);
    
    setLoading(true);
    try {
      const response = await invoiceDraftService.convertDraftToInvoice(draftId);
      
      showMessage('success', 'Draft converted to invoice successfully!', {
        invoiceNumber: response.data?.invoiceNumber || 'INV-' + response.data?.id?.slice(0, 8),
        customerName: draftToConvert?.customerName || 'No Customer',
        total: draftToConvert?.total || 0,
        itemsCount: draftToConvert?.items?.length || 0,
        paymentMode: draftToConvert?.paymentMode || 'Unknown'
      });
      setShowDraftsModal(false);
      getAllDrafts();
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to convert draft to invoice');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadDraft = async (draftId: string) => {
    setLoading(true);
    try {
      const response = await invoiceDraftService.getInvoiceDraftById(draftId);
      const draft = response.data;
      
      // Load draft data - use customerName and customerPhone from the formatted response
      setCustomerInfo({
        name: draft.customerName || '',
        phone: draft.customerPhone || '',
        gst: draft.tax > 0,
        discountPercentage: draft.discount > 0 ? (draft.discount / draft.subtotal) * 100 : 0,
      });
      
      const paymentData = {
        paymentMethod: draft.paymentMode || '',
        subtotal: Number(draft.subtotal) || 0,
        discount: Number(draft.discount) || 0,
        gst: Number(draft.tax) || 0,
        total: Number(draft.total) || 0,
      };
      setPaymentDetails(paymentData);

      // Load items if they exist - use the correct alias "items"
      const draftItems = draft.items || draft.InvoiceDraftItems || draft.invoice_draft_items || draft.InvoiceDraftItem || draft.invoice_draft_item || [];
      
      if (draftItems && draftItems.length > 0) {
        // We need to fetch the product details for each item
        const loadedItems = await Promise.all(
          draftItems.map(async (item: any) => {
            try {
              // Get product variant details
              const variantResponse = await fetch(`${API_URL}/product-variants/${item.variantId}`);
              if (variantResponse.ok) {
                const variantData = await variantResponse.json();
                
                const billingItem = {
                  id: item.variantId,
                  productId: variantData.data.productId,
                  variantId: item.variantId,
                  productName: variantData.data.product?.name || 'Unknown Product',
                  size: variantData.data.size || '',
                  color: variantData.data.color || '',
                  quantity: Number(item.quantity) || 0,
                  unitPrice: Number(variantData.data.price) || 0,
                  total: Number(item.total) || 0,
                  barcode: variantData.data.barcode || '',
                  stock_qty: Number(variantData.data.stock_qty) || 0,
                };
                return billingItem;
              } else {
                // Failed to fetch variant data
                return null;
              }
            } catch (error) {
              // Error loading item details
              return null;
            }
          })
        );
        
        const validItems = loadedItems.filter(item => item !== null);
        setBillingItems(validItems);
      } else {
        // No draft items found, clearing billing items
        setBillingItems([]);
      }
      
      showMessage('success', 'Draft loaded successfully!', {
        draftNumber: draft.draftNumber || 'Draft-' + draft.id?.slice(0, 8),
        customerName: draft.customerName || 'No Customer',
        total: draft.total || 0,
        itemsCount: draftItems?.length || 0,
        paymentMode: draft.paymentMode || 'Unknown'
      });
      setShowDraftsModal(false);
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to load draft');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDraft = async (draftId: string) => {
    if (!confirm('Are you sure you want to delete this draft? This action cannot be undone.')) return;
    
    // Find the draft details before deleting
    const draftToDelete = invoiceDrafts.find(draft => draft.id === draftId);
    
    setLoading(true);
    try {
      await invoiceDraftService.deleteInvoiceDraft(draftId);
      showMessage('success', 'Draft deleted successfully!', {
        draftNumber: draftToDelete?.draftNumber || 'Draft-' + draftId?.slice(0, 8),
        customerName: draftToDelete?.customerName || 'No Customer',
        total: draftToDelete?.total || 0
      });
      getAllDrafts();
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to delete draft');
    } finally {
      setLoading(false);
    }
  };

  const handleNewInvoice = () => {
    setBillingItems([]);
    setCustomerInfo({
      name: '',
      phone: '',
      gst: false,
      discountPercentage: 0,
    });
    setPaymentDetails({
      paymentMethod: '',
      subtotal: 0,
      discount: 0,
      gst: 0,
      total: 0,
    });
    setProduct(null);
    setSearchBarcode('');
    showMessage('success', 'New invoice created');
  };

  const addToBilling = (item: any) => {
    // Handle different data structures from barcode API vs product search
    const itemId = item.id || item.variantId;
    const productName = item.product?.name || item.productName;
    const price = Number(item.price);
    const stockQty = item.stock_qty;
    
    const existingItem = billingItems.find(
      billingItem => billingItem.variantId === itemId
    );

    if (existingItem) {
      if (existingItem.quantity < stockQty) {
        const updatedItems = billingItems.map(billingItem =>
          billingItem.variantId === itemId
            ? {
                ...billingItem,
                quantity: billingItem.quantity + 1,
                total: Number((billingItem.quantity + 1) * billingItem.unitPrice),
              }
            : billingItem
        );
        setBillingItems(updatedItems);
        showMessage('success', `${productName} quantity increased`);
      } else {
        showMessage('error', 'Cannot add more items - stock limit reached');
      }
    } else {
      const newItem: BillingItem = {
        id: itemId,
        productId: item.productId,
        variantId: itemId,
        productName: productName,
        size: item.size,
        color: item.color,
        quantity: 1,
        unitPrice: price,
        total: price,
        barcode: item.barcode,
        stock_qty: stockQty,
      };
      setBillingItems(prev => [...prev, newItem]);
      showMessage('success', `${productName} added to billing`);
    }
  };

  const handleQuantityChange = (variantId: string, newQuantity: number) => {
    const item = billingItems.find(item => item.variantId === variantId);
    if (!item) return;

    if (newQuantity <= 0) {
      setBillingItems(prev => prev.filter(item => item.variantId !== variantId));
      showMessage('info', 'Item removed from billing');
    } else if (newQuantity <= item.stock_qty) {
      const updatedItems = billingItems.map(billingItem =>
        billingItem.variantId === variantId
          ? {
              ...billingItem,
              quantity: newQuantity,
              total: Number(newQuantity * billingItem.unitPrice),
            }
          : billingItem
      );
      setBillingItems(updatedItems);
    } else {
      showMessage('error', 'Cannot exceed available stock');
    }
  };

  const handleRemoveItem = (variantId: string) => {
    setBillingItems(prev => prev.filter(item => item.variantId !== variantId));
    showMessage('info', 'Item removed from billing');
  };

  const handleSearchBarcode = async () => {
    if (!searchBarcode.trim()) {
      showMessage('error', 'Please enter a barcode');
      return;
    }

    setLoading(true);
    try {
      const response = await invoiceService.getItemByBarcode(searchBarcode);
      setProduct(response);
      // Automatically add to billing when barcode is scanned
      addToBilling(response);
      setSearchBarcode(''); // Clear the barcode input
      showMessage('success', 'Product found and added to billing!');
    } catch (error: any) {
      showMessage('error', error.message || 'Product not found');
      setProduct(null);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearchBarcode();
    }
  };

  const getAllProducts = async () => {
    try {
      const [products, categories, brands] = await Promise.all([
        ProductService.getAllProducts(),
        CategoryService.getAllCategories(),
        (await import('../functions/brand')).default.getAllBrand()
      ]);

      // Create lookup maps for category and brand names
      const categoryMap = Object.fromEntries(categories.map((cat: any) => [cat.id, cat.name]));
      const brandMap = Object.fromEntries(brands.map((brand: any) => [brand.id, brand.name]));

      // Flatten products and join names
      const flatProducts = products.flatMap((product: any) =>
        (product.variants || []).map((variant: any) => ({
          id: variant.id,
          product: {
            name: product.name,
            category: { name: categoryMap[product.categoryId] || '' },
            brand: { name: brandMap[product.brandId] || '' }
          },
          size: variant.size,
          color: variant.color,
          barcode: variant.barcode || '',
          price: variant.price,
          stock_qty: variant.stock_qty,
        }))
      );
      setAllProducts(flatProducts);
    } catch (error) {
      // Error fetching products
    }
  };

  const getAllCustomers = async () => {
    try {
      const response = await fetch(`${API_URL}/customers`);
      const result = await response.json();
      setAllCustomers(result.data || []);
    } catch (error) {
      // Error fetching customers
    }
  };

  const getAllInvoices = async () => {
    try {
      const response = await invoiceService.getAllInvoices();
      setAllInvoices(response || []);
    } catch (error) {
      // Error fetching invoices
    }
  };

  const handleCustomerSearch = (e: any) => {
    const searchValue = e.target.value;
    setCustomerSearch(searchValue);
    if(searchValue.length > 0){
      setCustomerToggle(true)
    }else{
      setCustomerToggle(false)
    }
  }

  const handleCustomerSelect = (customer: any) => {
    setCustomerInfo(prev => ({
      ...prev,
      name: customer.name,
      phone: customer.phoneNumber, // Use phoneNumber from backend model
    }));
    setCustomerSearch(customer.name);
    setCustomerToggle(false);
    showMessage('success', `Customer ${customer.name} selected`);
    setCustomerSearch('');
  };

  const handleCustomerKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setCustomerToggle(false);
    }
  };

  const filterProducts = allProducts.filter((item: any) => {
    return (
      item.product.name.toLowerCase().includes(searchProduct.toLowerCase()) ||
      item.size.toLowerCase().includes(searchProduct.toLowerCase()) ||
      item.color.toLowerCase().includes(searchProduct.toLowerCase()) ||
      item.barcode.toLowerCase().includes(searchProduct.toLowerCase()) ||
      item.product.category.name
        .toLowerCase()
        .includes(searchProduct.toLowerCase()) ||
      item.product.brand.name
        .toLowerCase()
        .includes(searchProduct.toLowerCase())
    );
  });

  useEffect(() => {
    getAllProducts();
    getAllCustomers();
    getAllDrafts();
    getAllInvoices();
  }, []);

  // Calculate analytics
  const todayStr = new Date().toISOString().split('T')[0];
  const totalSalesToday = allInvoices
    .filter(inv => inv.createdAt && new Date(inv.createdAt).toISOString().split('T')[0] === todayStr)
    .reduce((sum, inv) => sum + (Number(inv.total) || 0), 0);

  const lowStockCount = allProducts.filter((p: any) => p.stock_qty <= 10).length;
  const outOfStockCount = allProducts.filter((p: any) => p.stock_qty === 0).length;

  const getSalesTrendData = () => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toISOString().split('T')[0];
    }).reverse();

    return last7Days.map(date => {
      const dayInvoices = allInvoices.filter(invoice => {
        const invoiceDate = new Date(invoice.createdAt || '').toISOString().split('T')[0];
        return invoiceDate === date;
      });

      return {
        date: format(new Date(date), 'MMM dd'),
        revenue: dayInvoices.reduce((sum, invoice) => sum + (Number(invoice.total) || 0), 0),
        count: dayInvoices.length
      };
    });
  };

  const getCategoryDistribution = () => {
    const categoryCounts: any = {};
    allProducts.forEach((p: any) => {
      const catName = p.product?.category?.name || 'Uncategorized';
      categoryCounts[catName] = (categoryCounts[catName] || 0) + 1;
    });
    return Object.keys(categoryCounts).map(name => ({
      name,
      value: categoryCounts[name]
    })).sort((a, b) => b.value - a.value).slice(0, 5);
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="w-full relative overflow-hidden font-sans" style={{ backgroundColor: 'var(--surface)', color: 'var(--text-primary)' }}>
      {/* Background decorations */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-500/20 blur-[120px] pointer-events-none z-0" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-500/20 blur-[120px] pointer-events-none z-0" />
      
      <div className="relative z-10 p-6 sm:p-10 w-full">
      {message && (
        <Toast
          type={message.type}
          text={message.text}
          details={message.details}
          onClose={() => setMessage(null)}
        />
      )}

      {showDraftsModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h2 className="modal-title">
                Invoice Drafts ({invoiceDrafts.length})
              </h2>
              <button 
                className="modal-close"
                onClick={() => setShowDraftsModal(false)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>
            <div className="modal-content">
              {invoiceDrafts.length > 0 ? (
                invoiceDrafts.map((draft) => (
                  <div 
                    key={draft.id} 
                    className="draft-card"
                  >
                    <div className="draft-card-header">
                      <div>
                        <h3 className="draft-card-title">
                          {draft.draftNumber || 'Draft-' + draft.id?.slice(0, 8)}
                        </h3>
                        <p className="draft-card-meta">
                          {draft.customerName || 'No Customer'} • {draft.customerPhone || 'No Phone'}
                        </p>
                        <p className="draft-card-date">
                          {draft.createdAt ? format(new Date(draft.createdAt), 'MMM dd, yyyy HH:mm') : 'Unknown Date'}
                        </p>
                      </div>
                      <div className="draft-card-amount-container">
                        <p className="draft-card-amount">
                          ₹{(Number(draft.total) || 0).toFixed(2)}
                        </p>
                        <p className="draft-card-payment">
                          {draft.paymentMode || 'Unknown'}
                        </p>
                      </div>
                    </div>
                    <div className="draft-card-actions">
                      <button 
                        className="draft-btn load"
                        onClick={() => handleLoadDraft(draft.id)}
                        disabled={loading}
                      >
                        <RotateCcw size={14} />
                        Load
                      </button>
                      <button 
                        className="draft-btn delete"
                        onClick={() => handleDeleteDraft(draft.id)}
                        disabled={loading}
                      >
                        <Trash size={14} />
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="modal-empty-state">
                  <FileText size={48} className="modal-empty-icon" />
                  <p className="modal-empty-title">No drafts available</p>
                  <p className="modal-empty-subtitle">Save your first invoice as a draft</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── SaaS Hero Header ── */}
      <div className="saas-page-header fade-in-up" style={{ position: 'relative', overflow: 'hidden' }}>
        {/* shimmer line */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '1px', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)' }} />
        <div>
          <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', background: '#4ade80', boxShadow: '0 0 6px #4ade80' }} />
            ClothesInv Pro · Live Dashboard
          </p>
          <h1 className="saas-page-header-title" style={{ fontSize: '2.4rem' }}>
            {activeTab === 'analytics' ? 'Business Overview' : 'Point of Sale'}
          </h1>
          <p className="saas-page-header-sub">
            {activeTab === 'analytics'
              ? 'Real-time analytics and inventory insights'
              : 'Create invoices and manage customer transactions'}
          </p>
        </div>
        <div className="saas-page-header-meta" style={{ textAlign: 'right' }}>
          <div className="saas-page-header-time" style={{ fontSize: '2.4rem', fontWeight: 800, letterSpacing: '-2px', lineHeight: 1 }}>
            {format(currentTime, 'HH:mm')}
            <span style={{ fontSize: '1.4rem', opacity: 0.6 }}>:{format(currentTime, 'ss')}</span>
          </div>
          <div className="saas-page-header-date" style={{ marginTop: '4px' }}>{format(currentTime, 'EEEE, MMMM d, yyyy')}</div>
        </div>
      </div>

      {/* ── Tab Switcher ── */}
      <div className="saas-tab-switcher-container fade-in-up" style={{ animationDelay: '0.1s' }}>
        <button
          className={`saas-tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          <TrendingUp size={16} />
          Analytics Overview
        </button>
        <button
          className={`saas-tab-btn ${activeTab === 'pos' ? 'active' : ''}`}
          onClick={() => setActiveTab('pos')}
        >
          <ShoppingBag size={16} />
          Point of Sale (POS)
        </button>
      </div>

      {activeTab === 'analytics' ? (
        <div className="analytics-section animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>

          {/* ── KPI Stat Cards ── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem' }}>
            {[
              { title: "Today's Revenue", value: `₹${totalSalesToday.toLocaleString()}`, icon: DollarSign, color: '#6366f1', bg: 'rgba(99,102,241,0.1)', trend: '+8%', up: true, sub: 'vs yesterday' },
              { title: 'Total Invoices', value: allInvoices.length, icon: FileText, color: '#10b981', bg: 'rgba(16,185,129,0.1)', trend: '+12%', up: true, sub: 'all time' },
              { title: 'Total Products', value: allProducts.length, icon: Shirt, color: '#8b5cf6', bg: 'rgba(139,92,246,0.1)', trend: null, up: true, sub: 'variants in stock' },
              { title: 'Low Stock', value: lowStockCount, icon: AlertTriangle, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', trend: null, up: false, sub: '≤10 units' },
              { title: 'Out of Stock', value: outOfStockCount, icon: Package, color: '#ef4444', bg: 'rgba(239,68,68,0.1)', trend: null, up: false, sub: 'need urgent restock' },
            ].map((card, i) => (
              <div key={i} className="fade-in-up" style={{
                animationDelay: `${i * 0.07}s`,
                background: 'var(--surface-card)',
                border: '1px solid var(--border)',
                borderRadius: '20px',
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                transition: 'all 0.25s ease',
                cursor: 'default',
                position: 'relative',
                overflow: 'hidden'
              }}
              onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-3px)', e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.10)')}
              onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)', e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.06)')}
              >
                {/* Glow blob */}
                <div style={{ position: 'absolute', top: '-30px', right: '-30px', width: '100px', height: '100px', borderRadius: '50%', background: card.bg, filter: 'blur(30px)', pointerEvents: 'none' }} />
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                  <div style={{ width: '46px', height: '46px', borderRadius: '14px', background: card.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: card.color, flexShrink: 0 }}>
                    <card.icon size={22} />
                  </div>
                  {card.trend && (
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '3px 9px', borderRadius: '20px', background: card.up ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)', color: card.up ? '#10b981' : '#ef4444' }}>
                      {card.trend}
                    </span>
                  )}
                </div>
                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>{card.title}</div>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1, letterSpacing: '-1px' }}>{card.value}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '6px', fontWeight: 500 }}>{card.sub}</div>
                </div>
              </div>
            ))}
          </div>

          {/* ── Charts Row ── */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.25rem' }}>
            {/* Revenue Area Chart */}
            <div className="saas-card fade-in-up" style={{ animationDelay: '0.2s' }}>
              <div className="saas-card-header">
                <div>
                  <p className="saas-card-title">Revenue Trend</p>
                  <p className="saas-card-sub">Last 7 days performance</p>
                </div>
                <div className="saas-card-icon" style={{ background: 'rgba(99,102,241,0.1)', color: '#6366f1' }}>
                  <TrendingUp size={18} />
                </div>
              </div>
              <div className="saas-card-body" style={{ paddingTop: 0 }}>
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart data={getSalesTrendData()} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-soft)" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} dy={8} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} tickFormatter={v => `₹${v}`} />
                    <Tooltip
                      contentStyle={{ borderRadius: 12, border: '1px solid var(--border)', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', fontSize: 13, background: 'var(--surface-card)', color: 'var(--text-primary)' }}
                      formatter={(v: any) => [`₹${Number(v).toLocaleString()}`, 'Revenue']}
                    />
                    <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={3} fill="url(#revGrad)" dot={{ fill: '#6366f1', strokeWidth: 2, r: 4 }} activeDot={{ r: 6 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Category Donut Chart */}
            <div className="saas-card fade-in-up" style={{ animationDelay: '0.25s' }}>
              <div className="saas-card-header">
                <div>
                  <p className="saas-card-title">Category Mix</p>
                  <p className="saas-card-sub">Top 5 by product count</p>
                </div>
                <div className="saas-card-icon" style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981' }}>
                  <Folder size={18} />
                </div>
              </div>
              <div className="saas-card-body" style={{ paddingTop: 0 }}>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={getCategoryDistribution()} cx="50%" cy="45%" innerRadius={52} outerRadius={78} paddingAngle={4} dataKey="value">
                      {getCategoryDistribution().map((_, i) => (
                        <Cell key={i} fill={['#6366f1','#10b981','#f59e0b','#ef4444','#8b5cf6'][i % 5]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid var(--border)', background: 'var(--surface-card)', color: 'var(--text-primary)', fontSize: 12 }} />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" formatter={v => <span style={{ color: 'var(--text-secondary)', fontSize: 11, fontWeight: 500 }}>{v}</span>} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* ── Bottom Row: Recent Invoices + Stock Alerts + Quick Actions ── */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.25rem' }}>

            {/* Recent Invoices Table */}
            <div className="saas-card fade-in-up" style={{ animationDelay: '0.3s' }}>
              <div className="saas-card-header">
                <div>
                  <p className="saas-card-title">Recent Transactions</p>
                  <p className="saas-card-sub">Last {Math.min(allInvoices.length, 7)} invoices</p>
                </div>
                <div className="saas-card-icon" style={{ background: 'rgba(99,102,241,0.1)', color: '#6366f1' }}>
                  <FileText size={18} />
                </div>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border)' }}>
                      {['Invoice #', 'Customer', 'Amount', 'Status', 'Date'].map(h => (
                        <th key={h} style={{ padding: '0.75rem 1rem', textAlign: 'left', fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {allInvoices.slice(0, 7).map((inv: any, i: number) => (
                      <tr key={i} style={{ borderBottom: '1px solid var(--border-soft)', transition: 'background 0.15s' }}
                        onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface)')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                      >
                        <td style={{ padding: '0.9rem 1rem', fontWeight: 700, fontSize: '0.85rem', color: '#6366f1' }}>
                          {inv.invoiceNumber || `INV-${(i + 1).toString().padStart(3,'0')}`}
                        </td>
                        <td style={{ padding: '0.9rem 1rem', fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                          {inv.customerName || 'Walk-in'}
                        </td>
                        <td style={{ padding: '0.9rem 1rem', fontWeight: 800, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                          ₹{Number(inv.total || 0).toLocaleString()}
                        </td>
                        <td style={{ padding: '0.9rem 1rem' }}>
                          <span style={{
                            padding: '3px 10px', borderRadius: '20px', fontSize: '0.72rem', fontWeight: 700,
                            background: inv.status === 'paid' ? 'rgba(16,185,129,0.12)' : 'rgba(245,158,11,0.12)',
                            color: inv.status === 'paid' ? '#10b981' : '#f59e0b'
                          }}>
                            {inv.status || 'pending'}
                          </span>
                        </td>
                        <td style={{ padding: '0.9rem 1rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {inv.createdAt ? new Date(inv.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : '–'}
                        </td>
                      </tr>
                    ))}
                    {allInvoices.length === 0 && (
                      <tr><td colSpan={5} style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>No invoices yet</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right column: Stock Alerts + Quick Actions stacked */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Stock Alerts */}
              <div className="saas-card fade-in-up" style={{ animationDelay: '0.35s' }}>
                <div className="saas-card-header">
                  <div>
                    <p className="saas-card-title">Stock Alerts</p>
                    <p className="saas-card-sub">Items needing attention</p>
                  </div>
                  <div className="saas-card-icon" style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444' }}>
                    <AlertTriangle size={18} />
                  </div>
                </div>
                <div className="saas-card-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', paddingTop: 0 }}>
                  {[
                    { label: 'Out of Stock', count: outOfStockCount, color: '#ef4444', bg: 'rgba(239,68,68,0.1)', icon: Package },
                    { label: 'Low Stock (≤10)', count: lowStockCount, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', icon: AlertTriangle },
                  ].map((alert, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', padding: '0.875rem', borderRadius: '12px', background: 'var(--surface)', border: `1px solid var(--border)` }}>
                      <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: alert.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: alert.color, flexShrink: 0 }}>
                        <alert.icon size={18} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>{alert.label}</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 800, color: alert.color, lineHeight: 1.2 }}>{alert.count}</div>
                      </div>
                      <span style={{ fontSize: '0.7rem', color: alert.color, fontWeight: 700 }}>variants</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="saas-card fade-in-up" style={{ animationDelay: '0.4s' }}>
                <div className="saas-card-header">
                  <p className="saas-card-title">Quick Actions</p>
                </div>
                <div className="saas-card-body" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', paddingTop: 0 }}>
                  {[
                    { label: 'New Sale', sub: 'Open POS', icon: ShoppingBag, color: '#6366f1', bg: 'rgba(99,102,241,0.1)', action: () => setActiveTab('pos') },
                    { label: 'Products', sub: 'Manage', icon: Package, color: '#10b981', bg: 'rgba(16,185,129,0.1)', action: () => window.location.href = '/inventory' },
                    { label: 'Brands', sub: 'Configure', icon: Tag, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', action: () => window.location.href = '/brands' },
                    { label: 'Low Stock', sub: 'Restock', icon: AlertTriangle, color: '#ef4444', bg: 'rgba(239,68,68,0.1)', action: () => window.location.href = '/low-stock' },
                  ].map((act, i) => (
                    <button key={i} onClick={act.action} style={{
                      display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '0.5rem',
                      padding: '1rem', borderRadius: '14px', background: 'var(--surface)',
                      border: '1px solid var(--border)', cursor: 'pointer', transition: 'all 0.2s ease', textAlign: 'left'
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = act.bg, e.currentTarget.style.borderColor = act.color)}
                    onMouseLeave={e => (e.currentTarget.style.background = 'var(--surface)', e.currentTarget.style.borderColor = 'var(--border)')}
                    >
                      <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: act.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: act.color }}>
                        <act.icon size={17} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--text-primary)' }}>{act.label}</div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{act.sub}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

      ) : (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

          {/* POS Header Bar */}
          <div style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', borderRadius: '20px', padding: '1.25rem 1.75rem', display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap', border: '1px solid rgba(99,102,241,0.2)', boxShadow: '0 4px 24px rgba(0,0,0,0.15)' }}>
            {/* Barcode scanner */}
            <div style={{ flex: 1, minWidth: '260px', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <div style={{ position: 'relative', flex: 1 }}>
                <Scan size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                <input type="text" placeholder="Scan barcode or enter code…" value={searchBarcode}
                  onChange={e => setSearchBarcode(e.target.value)} onKeyPress={handleKeyPress}
                  style={{ width: '100%', padding: '0.7rem 1rem 0.7rem 2.5rem', borderRadius: '12px', border: '1px solid rgba(99,102,241,0.3)', background: 'rgba(255,255,255,0.05)', color: '#f1f5f9', fontSize: '0.875rem', outline: 'none' }}
                  onFocus={e => e.currentTarget.style.borderColor = '#6366f1'}
                  onBlur={e => e.currentTarget.style.borderColor = 'rgba(99,102,241,0.3)'}
                />
              </div>
              <button onClick={handleSearchBarcode} disabled={loading}
                style={{ padding: '0.7rem 1.25rem', borderRadius: '12px', border: 'none', background: 'linear-gradient(135deg,#6366f1,#4f46e5)', color: '#fff', fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap', opacity: loading ? 0.6 : 1 }}>
                <Scan size={15} />{loading ? 'Adding…' : 'Add Item'}
              </button>
            </div>
            {/* Toolbar buttons */}
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {[
                { label: 'New Cart', icon: Plus, action: handleNewInvoice },
                { label: `Drafts${invoiceDrafts.length > 0 ? ` (${invoiceDrafts.length})` : ''}`, icon: FileText, action: handleDraftsButtonClick },
              ].map((btn, i) => (
                <button key={i} onClick={btn.action}
                  style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '0.65rem 1rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.07)', color: '#e2e8f0', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer', transition: 'all 0.2s' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.14)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.07)'}>
                  <btn.icon size={14} />{btn.label}
                </button>
              ))}
            </div>
            {/* Live stats */}
            <div style={{ display: 'flex', gap: '1.25rem', marginLeft: 'auto' }}>
              {[
                { label: 'Items in Cart', value: billingItems.length, color: '#818cf8' },
                { label: 'Cart Total', value: `₹${paymentDetails.total.toFixed(0)}`, color: '#34d399' },
              ].map((s, i) => (
                <div key={i} style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '1.3rem', fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.value}</div>
                  <div style={{ fontSize: '0.65rem', color: '#64748b', fontWeight: 600, marginTop: '2px' }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Main POS Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '1.25rem', minHeight: '600px' }}>

            {/* ── Catalogue Panel ── */}
            <div className="saas-card" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <div className="saas-card-header">
                <div>
                  <p className="saas-card-title">Product Catalogue</p>
                  <p className="saas-card-sub">{filterProducts.length} variants available</p>
                </div>
                <div className="saas-card-icon" style={{ background: 'rgba(99,102,241,0.1)', color: '#6366f1' }}><Package size={17} /></div>
              </div>
              {/* Search */}
              <div style={{ padding: '0 1.25rem 1rem' }}>
                <div style={{ position: 'relative' }}>
                  <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input type="text" placeholder="Search name, size, color, barcode…" value={searchProduct} onChange={e => setSearchProduct(e.target.value)}
                    style={{ width: '100%', padding: '0.6rem 1rem 0.6rem 2.25rem', borderRadius: '12px', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-primary)', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
                    onFocus={e => e.currentTarget.style.borderColor = '#6366f1'}
                    onBlur={e => e.currentTarget.style.borderColor = 'var(--border)'}
                  />
                </div>
              </div>
              {/* Product grid */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '0 1.25rem 1.25rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '0.75rem', alignContent: 'start' }}>
                {filterProducts.map((item: any) => {
                  const outOfStock = item.stock_qty <= 0;
                  const lowStock = item.stock_qty > 0 && item.stock_qty <= 10;
                  return (
                    <div key={item.id} onClick={() => !outOfStock && addToBilling(item)}
                      style={{ background: 'var(--surface)', border: `1px solid ${outOfStock ? 'var(--border)' : 'var(--border)'}`, borderRadius: '14px', padding: '0.875rem', cursor: outOfStock ? 'not-allowed' : 'pointer', opacity: outOfStock ? 0.5 : 1, transition: 'all 0.18s', display: 'flex', flexDirection: 'column', gap: '0.5rem', position: 'relative', overflow: 'hidden' }}
                      onMouseEnter={e => { if (!outOfStock) { (e.currentTarget as HTMLElement).style.borderColor = '#6366f1'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 6px 16px rgba(99,102,241,0.15)'; } }}
                      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLElement).style.transform = 'none'; (e.currentTarget as HTMLElement).style.boxShadow = 'none'; }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <span style={{ fontSize: '0.65rem', fontWeight: 700, padding: '2px 7px', borderRadius: '20px', background: outOfStock ? 'rgba(239,68,68,0.1)' : lowStock ? 'rgba(245,158,11,0.1)' : 'rgba(16,185,129,0.1)', color: outOfStock ? '#ef4444' : lowStock ? '#f59e0b' : '#10b981' }}>
                          {outOfStock ? 'Out of stock' : `${item.stock_qty} left`}
                        </span>
                        <span style={{ fontWeight: 800, fontSize: '0.9rem', color: '#6366f1' }}>₹{item.price}</span>
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--text-primary)', lineHeight: 1.3 }}>{item.product.name}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '3px' }}>{item.size} · {item.color}</div>
                      </div>
                      {!outOfStock && (
                        <button onClick={e => { e.stopPropagation(); addToBilling(item); }}
                          style={{ width: '100%', padding: '0.4rem', borderRadius: '8px', border: 'none', background: 'rgba(99,102,241,0.1)', color: '#6366f1', fontWeight: 700, fontSize: '0.75rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', transition: 'background 0.15s' }}
                          onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(99,102,241,0.2)'}
                          onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'rgba(99,102,241,0.1)'}>
                          <Plus size={12} /> Add
                        </button>
                      )}
                    </div>
                  );
                })}
                {filterProducts.length === 0 && (
                  <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                    <Package size={40} style={{ opacity: 0.3, marginBottom: '0.75rem' }} />
                    <p style={{ fontWeight: 600 }}>No products found</p>
                  </div>
                )}
              </div>
            </div>

            {/* ── Order Panel ── */}
            <div className="saas-card" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              {/* Cart header */}
              <div className="saas-card-header">
                <div>
                  <p className="saas-card-title">Current Cart</p>
                  <p className="saas-card-sub">#{new Date().getTime().toString().slice(-6)}</p>
                </div>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '4px 10px', borderRadius: '20px', background: 'rgba(99,102,241,0.1)', color: '#6366f1' }}>{billingItems.length} items</span>
              </div>

              {/* Cart items */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '0 1.25rem' }}>
                {billingItems.length > 0 ? billingItems.map(item => (
                  <div key={item.variantId} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 0', borderBottom: '1px solid var(--border-soft)' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(99,102,241,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6366f1', flexShrink: 0 }}>
                      <ShoppingBag size={16} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.productName}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{item.size} · {item.color} · ₹{item.unitPrice}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', padding: '2px 4px' }}>
                      <button onClick={() => handleQuantityChange(item.variantId, item.quantity - 1)} style={{ width: '22px', height: '22px', borderRadius: '6px', border: 'none', background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Minus size={11} /></button>
                      <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)', minWidth: '18px', textAlign: 'center' }}>{item.quantity}</span>
                      <button onClick={() => handleQuantityChange(item.variantId, item.quantity + 1)} disabled={item.quantity >= item.stock_qty} style={{ width: '22px', height: '22px', borderRadius: '6px', border: 'none', background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Plus size={11} /></button>
                    </div>
                    <span style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--text-primary)', minWidth: '52px', textAlign: 'right' }}>₹{item.total.toLocaleString()}</span>
                    <button onClick={() => handleRemoveItem(item.variantId)} style={{ width: '26px', height: '26px', borderRadius: '7px', border: 'none', background: 'rgba(239,68,68,0.08)', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Trash2 size={13} /></button>
                  </div>
                )) : (
                  <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-muted)' }}>
                    <ShoppingBag size={44} style={{ opacity: 0.2, marginBottom: '0.75rem' }} />
                    <p style={{ fontWeight: 600, marginBottom: '4px' }}>Cart is empty</p>
                    <span style={{ fontSize: '0.78rem' }}>Click a product to add it</span>
                  </div>
                )}
              </div>

              {/* Checkout section */}
              <div style={{ borderTop: '1px solid var(--border)', padding: '1rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {/* Customer search */}
                <div style={{ position: 'relative' }}>
                  <Search size={13} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input type="text" placeholder="Find customer…" value={customerSearch} onChange={handleCustomerSearch} onKeyDown={handleCustomerKeyPress}
                    style={{ width: '100%', padding: '0.55rem 0.75rem 0.55rem 2rem', borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-primary)', fontSize: '0.8rem', outline: 'none', boxSizing: 'border-box' }} />
                  {customerToggle && (
                    <div style={{ position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0, background: 'var(--surface-card)', border: '1px solid var(--border)', borderRadius: '10px', zIndex: 50, maxHeight: '160px', overflowY: 'auto', boxShadow: '0 8px 20px rgba(0,0,0,0.1)' }}>
                      {allCustomers?.filter((c: any) => { const s = customerSearch.toLowerCase().trim(); return c.name.toLowerCase().includes(s) || c.phoneNumber.includes(s); }).map((c: any) => (
                        <div key={c.id} onClick={() => handleCustomerSelect(c)}
                          style={{ padding: '0.65rem 0.875rem', cursor: 'pointer', fontSize: '0.82rem', display: 'flex', justifyContent: 'space-between' }}
                          onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--surface)'}
                          onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
                          <strong>{c.name}</strong><span style={{ color: 'var(--text-muted)' }}>{c.phoneNumber}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {/* Customer inputs */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  <input type="text" placeholder="Customer Name" value={customerInfo.name} onChange={e => setCustomerInfo(p => ({ ...p, name: e.target.value }))}
                    style={{ padding: '0.55rem 0.75rem', borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-primary)', fontSize: '0.8rem', outline: 'none' }} />
                  <input type="text" placeholder="Phone Number" value={customerInfo.phone} onChange={e => setCustomerInfo(p => ({ ...p, phone: e.target.value }))}
                    style={{ padding: '0.55rem 0.75rem', borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-primary)', fontSize: '0.8rem', outline: 'none' }} />
                </div>
                {/* GST + Discount */}
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '0.5rem 0.75rem', borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--surface)', cursor: 'pointer', flex: 1 }} onClick={() => setCustomerInfo(p => ({ ...p, gst: !p.gst }))}>
                    <div style={{ width: '32px', height: '18px', borderRadius: '9px', background: customerInfo.gst ? '#6366f1' : 'var(--border)', position: 'relative', transition: 'background 0.2s', flexShrink: 0 }}>
                      <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '2px', left: customerInfo.gst ? '16px' : '2px', transition: 'left 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.2)' }} />
                    </div>
                    <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)' }}>GST 18%</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '0.5rem 0.75rem', borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--surface)', flex: 1 }}>
                    <Tag size={12} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                    <input type="number" placeholder="Discount %" value={customerInfo.discountPercentage === 0 ? '' : customerInfo.discountPercentage}
                      onChange={e => setCustomerInfo(p => ({ ...p, discountPercentage: parseFloat(e.target.value) || 0 }))}
                      style={{ width: '100%', border: 'none', background: 'transparent', color: 'var(--text-primary)', fontSize: '0.8rem', outline: 'none' }} />
                  </div>
                </div>
                {/* Totals */}
                <div style={{ background: 'var(--surface)', borderRadius: '12px', padding: '0.875rem', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  {[['Subtotal', `₹${paymentDetails.subtotal.toFixed(2)}`], ['Discount', `-₹${paymentDetails.discount.toFixed(2)}`], ['Tax (GST)', `₹${paymentDetails.gst.toFixed(2)}`]].map(([k, v]) => (
                    <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      <span>{k}</span><span style={{ color: k === 'Discount' ? '#ef4444' : undefined }}>{v}</span>
                    </div>
                  ))}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.1rem', color: 'var(--text-primary)', borderTop: '1px solid var(--border)', paddingTop: '0.5rem', marginTop: '0.25rem' }}>
                    <span>Total</span><span style={{ color: '#6366f1' }}>₹{paymentDetails.total.toFixed(2)}</span>
                  </div>
                </div>
                {/* Payment method */}
                <select value={paymentDetails.paymentMethod} onChange={e => setPaymentDetails(p => ({ ...p, paymentMethod: e.target.value }))}
                  style={{ padding: '0.6rem 0.875rem', borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--surface)', color: paymentDetails.paymentMethod ? 'var(--text-primary)' : 'var(--text-muted)', fontSize: '0.85rem', cursor: 'pointer', outline: 'none' }}>
                  <option value="" disabled>Select Payment Method</option>
                  <option value="cash">💵 Cash Payment</option>
                  <option value="card">💳 Card Payment</option>
                  <option value="upi">📱 UPI / Scanner</option>
                  <option value="bank">🏦 Bank Transfer</option>
                </select>
                {/* Action buttons */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '0.625rem' }}>
                  <button onClick={handleSaveDraft} disabled={loading || billingItems.length === 0}
                    style={{ padding: '0.75rem', borderRadius: '12px', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-secondary)', fontWeight: 700, fontSize: '0.85rem', cursor: billingItems.length === 0 ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', opacity: billingItems.length === 0 ? 0.5 : 1, transition: 'all 0.2s' }}>
                    <Save size={15} /> Draft
                  </button>
                  <button onClick={handlePrintAndSave} disabled={loading || billingItems.length === 0}
                    style={{ padding: '0.75rem', borderRadius: '12px', border: 'none', background: billingItems.length === 0 ? 'rgba(99,102,241,0.3)' : 'linear-gradient(135deg,#6366f1,#4f46e5)', color: '#fff', fontWeight: 700, fontSize: '0.875rem', cursor: billingItems.length === 0 ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', boxShadow: billingItems.length > 0 ? '0 4px 14px rgba(99,102,241,0.4)' : 'none', transition: 'all 0.2s' }}>
                    <Printer size={16} /> Complete &amp; Print
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      </div>
    </div>
  );
};

export default Dashboard;
