
import { Order, CartItem, Fabric } from '../types';
import { getEmailSettings } from './storage';
import { getFabricUrl, SHAPE_CONFIGS } from '../constants';
import { ShapeType } from '../types';
import emailjs from '@emailjs/browser';

/**
 * Generates a professional HTML email for both Admin and Customer.
 * Replaces the previous simple customer list with the full admin-style layout.
 */
const generateStyledOrderEmail = (order: Order, title: string, footerText: string): string => {
  // 1. Build Items HTML
  const itemsHtml = order.items.map((item) => {
    const isService = item.config.isMeasurementOnly;
    const name = isService ? 'Pro Measurement Service' : item.config.material?.name || 'Custom Shade';
    
    // Image URL (Use thumbnail)
    const imgUrl = item.config.material 
      ? getFabricUrl(item.config.material.cloudinaryId, 'thumb') 
      : 'https://res.cloudinary.com/dcmlcfynd/image/upload/v1761756245/woocommerce-placeholder.webp';

    // Technical Details Block
    let techSpecs = '';
    if (!isService) {
        const shape = item.config.shape;
        
        // Customizations
        const cust = order.customizations && order.customizations[item.id];
        let custDetails = '';
        if (cust) {
             custDetails = `
             <div style="margin-top: 6px; color: #333; font-size: 12px; background: #f3f4f6; padding: 6px; border-radius: 4px;">
                <div><strong>Roll:</strong> ${cust.rollType}</div>
                <div><strong>Control:</strong> ${cust.controlPosition}</div>
                <div><strong>Hem:</strong> ${cust.bottomBar}</div>
             </div>`;
        }

        let dimensionsHtml = '';
        
        if (shape === 'Standard') {
            const wFrac = item.config.widthFraction !== '0' ? ` ${item.config.widthFraction}` : '';
            const hFrac = item.config.heightFraction !== '0' ? ` ${item.config.heightFraction}` : '';
            const w = `${item.config.width}${wFrac}`;
            const h = `${item.config.height}${hFrac}`;
            dimensionsHtml = `<div><strong>${w}" W x ${h}" H</strong></div>`;
        } else {
            // Specialty Shape Handling - Show ALL dimensions with FRACTIONS
            let dimsString = '';
            if (item.config.customDims && SHAPE_CONFIGS[shape as ShapeType]) {
                const shapeConfig = SHAPE_CONFIGS[shape as ShapeType];
                
                dimsString = shapeConfig.inputs.map(input => {
                    const val = item.config.customDims?.[input.key];
                    const frac = item.config.customFracs?.[input.key];
                    const fracString = (frac && frac !== '0') ? ` ${frac}` : '';
                    
                    return `<div style="white-space: nowrap;">${input.label}: <strong>${val}${fracString}"</strong></div>`;
                }).join('');
            }
            // Fallback if structure missing
            if (!dimsString && item.config.customDims) {
                 dimsString = Object.entries(item.config.customDims)
                    .map(([key, val]) => `<div>${key}: <strong>${val}"</strong></div>`)
                    .join('');
            }

            dimensionsHtml = `
                <div style="color: #be185d; font-weight: bold; margin-bottom: 4px; text-decoration: underline;">${shape}</div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px; margin-bottom: 4px; font-size: 12px;">
                    ${dimsString}
                </div>
            `;
        }

        techSpecs = `
        <div style="font-size: 13px; color: #666; margin-top: 6px; line-height: 1.4;">
            ${dimensionsHtml}
            <div>${item.config.mountType}</div>
            <div>${item.config.controlType} 
                ${item.config.controlType === 'Motorized' && item.config.motorPower ? `(${item.config.motorPower})` : ''}
                ${item.config.controlType === 'Motorized' ? `
                <span style="color: #4f46e5;">
                    ${item.config.motorizedController ? '+ Remote ' : ''}
                    ${item.config.motorizedHub ? '+ Hub' : ''}
                </span>` : ''}
            </div>
            ${custDetails}
        </div>`;
    } else {
        techSpecs = `<div style="font-size: 13px; color: #666; margin-top: 4px;"><strong>Location:</strong> ${item.config.installer?.location}</div>`;
    }

    return `
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 8px;">
        <tr style="vertical-align: top">
          <td style="padding: 16px 8px 0 4px; display: inline-block; width: max-content">
            <img style="height: 64px; width: 64px; object-fit: cover; border-radius: 4px; border: 1px solid #eee;" src="${imgUrl}" alt="item" />
          </td>
          <td style="padding: 16px 8px 0 8px; width: 100%">
            <div style="font-weight: bold; color: #333;">${name}</div>
            ${techSpecs}
            <div style="font-size: 14px; color: #888; padding-top: 4px">QTY: ${item.config.quantity}</div>
          </td>
          <td style="padding: 16px 4px 0 0; white-space: nowrap">
            <strong>$${item.totalPrice.toFixed(2)}</strong>
          </td>
        </tr>
      </table>
    `;
  }).join('');

  // 2. Installer / Service Info Logic
  let installerHtml = '';
  // Find the first item that has an installer attached (usually shared across order)
  const installerItem = order.items.find(i => i.config.installer);
  if (installerItem && installerItem.config.installer) {
      const { installer, measureService, installService } = installerItem.config;
      
      // Add requested times if available
      let timesHtml = '';
      if (order.appointmentSlots && order.appointmentSlots.length > 0) {
          timesHtml = `
          <div style="margin-top: 12px; background: #fff; padding: 8px; border-radius: 4px; border: 1px dashed #c7d2fe;">
             <div style="font-weight:bold; font-size:12px; margin-bottom:4px; color:#4338ca;">Requested Availability:</div>
             <ul style="margin:0; padding-left:16px; font-size:12px;">
                ${order.appointmentSlots.map(s => `<li>${s}</li>`).join('')}
             </ul>
          </div>
          `;
      }

      installerHtml = `
      <div style="margin: 16px; padding: 16px; background-color: #e0e7ff; border: 1px solid #c7d2fe; border-radius: 6px;">
          <div style="font-size: 11px; font-weight: bold; text-transform: uppercase; color: #3730a3; letter-spacing: 0.5px; margin-bottom: 8px;">Professional Services</div>
          <div style="font-size: 15px; font-weight: bold; color: #1e1b4b;">${installer.name}</div>
          <div style="font-size: 13px; color: #4338ca; margin-bottom: 8px;">${installer.location} • ID: ${installer.id}</div>
          
          <div style="border-top: 1px solid #c7d2fe; padding-top: 8px; font-size: 13px; color: #333;">
             ${measureService || installerItem.config.isMeasurementOnly ? '<div>✅ <strong>Measurement Service</strong> Requested</div>' : ''}
             ${installService ? '<div>✅ <strong>Professional Installation</strong> Requested</div>' : ''}
          </div>
          ${timesHtml}
      </div>`;
  }

  // 3. Survey Data (If Available)
  let surveyHtml = '';
  if (order.deliveryNotes || order.referralSource || order.isCommercial) {
      surveyHtml = `
      <div style="margin: 16px; padding: 16px; background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 6px;">
          <div style="font-size: 11px; font-weight: bold; text-transform: uppercase; color: #166534; letter-spacing: 0.5px; margin-bottom: 8px;">Delivery & Notes</div>
          ${order.isCommercial ? '<div style="font-weight:bold; color: #b91c1c; margin-bottom:4px;">🏢 Commercial Address</div>' : ''}
          ${order.deliveryNotes ? `<div style="font-size: 13px; color: #333; margin-bottom:4px;"><strong>Notes:</strong> ${order.deliveryNotes}</div>` : ''}
          ${order.referralSource ? `<div style="font-size: 13px; color: #333;"><strong>Source:</strong> ${order.referralSource}</div>` : ''}
      </div>`;
  }

  // 4. Calculations
  const shippingCost = order.total > 500 || order.items.every(i => i.config.isMeasurementOnly) ? 0 : 25;

  return `
<div style="font-family: system-ui, sans-serif, Arial; font-size: 14px; color: #333; padding: 14px 8px; background-color: #f5f5f5;">
  <div style="max-width: 600px; margin: auto; background-color: #fff; border-radius: 4px; overflow: hidden;">
    
    <!-- Header -->
    <div style="border-top: 6px solid #4f46e5; padding: 16px; background-color: #fff; border-bottom: 1px solid #eee;">
      <a style="text-decoration: none; outline: none; margin-right: 8px; vertical-align: middle" href="https://worldwide-shades.com" target="_blank">
        <span style="font-size: 18px; font-weight: bold; color: #333;">World Wide Shades</span>
      </a>
      <span style="font-size: 16px; vertical-align: middle; border-left: 1px solid #333; padding-left: 8px;">
        <strong>${title}</strong>
      </span>
    </div>

    <!-- Shipping Info Block (Only show if not empty default) -->
    ${order.customer.address !== 'N/A' ? `
    <div style="padding: 16px; background-color: #f9fafb; border-bottom: 1px solid #eee;">
        <div style="font-size: 12px; font-weight: bold; text-transform: uppercase; color: #666; mb-2;">Shipping Information</div>
        <div style="font-size: 15px; font-weight: bold; color: #333; margin-top: 4px;">${order.customer.firstName} ${order.customer.lastName}</div>
        <div style="margin-top: 4px;">${order.customer.address}</div>
        <div>${order.customer.city}, ${order.customer.state} ${order.customer.zip}</div>
        <div style="margin-top: 8px; color: #666;">
            <a href="mailto:${order.customer.email}" style="color: #4f46e5; text-decoration: none;">${order.customer.email}</a> • ${order.customer.phone || 'No Phone'}
        </div>
    </div>` : ''}

    <!-- Installer Info (If Applicable) -->
    ${installerHtml}

    <!-- Survey Info -->
    ${surveyHtml}

    <div style="padding: 0 16px;">
      <div style="text-align: left; font-size: 14px; padding-top: 16px; padding-bottom: 4px; border-bottom: 2px solid #333;">
        <strong>Order # ${order.id}</strong> <span style="float:right; color:#666; font-weight:normal;">${new Date(order.date).toLocaleDateString()}</span>
      </div>
      
      ${itemsHtml}
      
      <div style="padding: 24px 0;">
        <div style="border-top: 2px solid #333"></div>
      </div>
      
      <table style="border-collapse: collapse; width: 100%; text-align: right">
        ${order.discount ? `
        <tr>
          <td style="width: 60%"></td>
          <td>Discount (${order.discount.code})</td>
          <td style="padding: 8px; white-space: nowrap; color: #16a34a;">-$${order.discount.amount.toFixed(2)}</td>
        </tr>` : ''}
        <tr>
          <td style="width: 60%"></td>
          <td>Shipping</td>
          <td style="padding: 8px; white-space: nowrap">${shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}</td>
        </tr>
        <tr>
          <td style="width: 60%"></td>
          <td style="border-top: 2px solid #333; padding-top: 16px;">
            <strong style="white-space: nowrap">Order Total</strong>
          </td>
          <td style="padding: 16px 8px; border-top: 2px solid #333; white-space: nowrap">
            <strong style="font-size: 18px;">$${order.total.toFixed(2)}</strong>
          </td>
        </tr>
      </table>
    </div>
    
    <div style="padding: 20px;"></div>
  </div>
  
  <div style="max-width: 600px; margin: auto; text-align: center; padding-top: 20px;">
    <p style="color: #999; font-size: 12px;">
      ${footerText}
    </p>
  </div>
</div>
  `;
};

// --- SENDING FUNCTIONS ---

export const sendOrderConfirmation = async (order: Order, overrideEmail?: string) => {
  const settings = getEmailSettings();
  
  // Use fallback to admin template if customer template is missing
  let templateId = settings.customerTemplateId;
  if (!templateId && settings.adminTemplateId) {
      console.warn("⚠️ Customer Template ID missing. Falling back to Admin Template ID.");
      templateId = settings.adminTemplateId;
  }

  // Validation Check
  if (!settings.serviceId || !settings.publicKey || !templateId) {
      const msg = "⚠️ Email Configuration Incomplete. Please check Admin > Settings.";
      console.warn(msg);
      return false;
  }

  try {
    const htmlBody = generateStyledOrderEmail(
        order, 
        "Order Confirmation", 
        "Thank you for shopping with World Wide Shades. We will notify you when production begins."
    );

    const targetEmail = overrideEmail || order.customer.email;

    const templateParams = {
      order_id: order.id,
      to_name: order.customer.firstName,
      to_email: targetEmail, 
      email: targetEmail,
      order_total: order.total.toFixed(2),
      order_date: new Date(order.date).toLocaleDateString(),
      message_html: htmlBody, 
      shipping_address: `${order.customer.address}, ${order.customer.city}, ${order.customer.state} ${order.customer.zip}`
    };

    console.log(`Sending Customer Email to ${targetEmail}...`);
    await emailjs.send(settings.serviceId, templateId, templateParams, settings.publicKey);
    console.log(`✅ Customer confirmation sent successfully.`);
    return true;

  } catch (error: any) {
    console.error('❌ FAILED to send customer email.', error);
    return false;
  }
};

export const sendAdminNotification = async (order: Order, overrideEmail?: string) => {
  const settings = getEmailSettings();

  if (!settings.serviceId || !settings.publicKey || !settings.adminTemplateId) {
      const msg = "⚠️ Email Configuration Missing: Please go to Admin > Settings.";
      console.warn(msg);
      if(typeof window !== 'undefined') alert(msg);
      return false;
  }

  const targetEmail = overrideEmail || settings.adminEmail || 'hello@worldwideshades.com';

  try {
    const fullHtmlBody = generateStyledOrderEmail(
        order, 
        "New Order Notification", 
        `Admin Notification • Payment: ${order.paymentMethod}<br />Sent automatically from the WWS Application.`
    );

    const templateParams = {
      order_id: order.id,
      customer_name: `${order.customer.firstName} ${order.customer.lastName}`,
      customer_email: order.customer.email,
      customer_phone: order.customer.phone || 'N/A',
      order_total: order.total.toFixed(2),
      message_html: fullHtmlBody, 
      shipping_address: `${order.customer.address}, ${order.customer.city}, ${order.customer.state} ${order.customer.zip}`,
      to_email: targetEmail,
      email: targetEmail, 
    };

    console.log(`Sending Admin Notification to ${targetEmail}...`);
    await emailjs.send(settings.serviceId, settings.adminTemplateId, templateParams, settings.publicKey);
    
    console.log(`✅ Admin notification sent successfully.`);
    return true;

  } catch (error: any) {
    console.error('❌ FAILED to send admin notification.', error);
    if (error?.text) alert(`Email Error: ${error.text}`);
    return false;
  }
};

export const sendQuoteRequest = async (order: Order) => {
    const settings = getEmailSettings();
    if (!settings.serviceId || !settings.publicKey || !settings.adminTemplateId) {
        alert("Email service not configured.");
        return false;
    }

    try {
        const fullHtmlBody = generateStyledOrderEmail(
            order, 
            "Bulk Quote Request", 
            `<strong>Commercial Quote Request</strong><br />Please contact the customer immediately.`
        );

        const templateParams = {
            order_id: `QUOTE-${order.id}`,
            customer_name: `${order.customer.firstName} ${order.customer.lastName}`,
            customer_email: order.customer.email,
            customer_phone: order.customer.phone || 'N/A',
            order_total: order.total.toFixed(2),
            message_html: fullHtmlBody, 
            shipping_address: "Quote Request - Address N/A",
            to_email: settings.adminEmail || 'hello@worldwideshades.com',
            email: settings.adminEmail || 'hello@worldwideshades.com',
        };

        await emailjs.send(settings.serviceId, settings.adminTemplateId, templateParams, settings.publicKey);
        return true;
    } catch (error) {
        console.error("Quote request failed:", error);
        return false;
    }
};

export const shareCartByEmail = async (cart: CartItem[], swatches: Fabric[], targetEmail: string) => {
    const settings = getEmailSettings();
    let templateId = settings.customerTemplateId || settings.adminTemplateId;

    if (!settings.serviceId || !settings.publicKey || !templateId) {
        alert("Email service not configured. Please contact admin.");
        return false;
    }

    // Convert Cart to Temporary Order Structure for generator
    const total = cart.reduce((acc, item) => acc + item.totalPrice, 0);
    const mockOrder: Order = {
        id: `DRAFT-${Math.floor(Math.random() * 9000) + 1000}`,
        customer: {
            firstName: 'Partner',
            lastName: 'Review',
            email: targetEmail,
            address: 'N/A',
            city: '',
            state: '',
            zip: ''
        },
        items: cart,
        swatches: swatches,
        customizations: {}, 
        total: total,
        status: 'Pending',
        date: new Date().toISOString(),
        paymentMethod: 'N/A'
    };

    const htmlBody = generateStyledOrderEmail(
        mockOrder,
        "Shared Shopping Cart",
        "This cart was shared with you for review. To purchase, visit World Wide Shades."
    );

    try {
        const templateParams = {
            order_id: mockOrder.id,
            to_name: "Design Partner",
            to_email: targetEmail,
            email: targetEmail,
            order_total: total.toFixed(2),
            order_date: new Date().toLocaleDateString(),
            message_html: htmlBody,
            shipping_address: "Not Provided Yet"
        };

        await emailjs.send(settings.serviceId, templateId, templateParams, settings.publicKey);
        return true;
    } catch (error) {
        console.error("Failed to share cart:", error);
        return false;
    }
}
