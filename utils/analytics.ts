
/**
 * ANALYTICS ENGINE
 * ----------------
 * This utility handles tracking user events throughout the application.
 * It automatically detects traffic sources (UTM parameters) and logs events.
 * 
 * In a production environment, this would connect to:
 * - Google Analytics 4 (via window.dataLayer)
 * - Meta Pixel (via fbq)
 * - Segment / Mixpanel
 */

export const initAnalytics = () => {
  // Parse traffic source from URL
  const params = new URLSearchParams(window.location.search);
  const source = params.get('utm_source') || (document.referrer.includes('google') ? 'google' : 'direct');
  const medium = params.get('utm_medium') || 'none';
  const campaign = params.get('utm_campaign') || 'none';

  // Persist source in session for the duration of the visit
  // This allows us to attribute a purchase to the original source even if they navigate around
  if (!sessionStorage.getItem('wws_session_id')) {
    const sessionId = `sess_${Math.random().toString(36).substr(2, 9)}`;
    sessionStorage.setItem('wws_session_id', sessionId);
    sessionStorage.setItem('wws_source', source);
    sessionStorage.setItem('wws_medium', medium);
    sessionStorage.setItem('wws_campaign', campaign);
    
    trackEvent('session_start', {
      referrer: document.referrer,
      landing_page: window.location.pathname,
      user_agent: navigator.userAgent
    });
  }
};

export const trackEvent = (eventName: string, properties: Record<string, any> = {}) => {
  const sessionId = sessionStorage.getItem('wws_session_id');
  const source = sessionStorage.getItem('wws_source') || 'direct';
  const medium = sessionStorage.getItem('wws_medium') || 'none';
  
  const payload = {
    event: eventName,
    timestamp: new Date().toISOString(),
    session_id: sessionId,
    traffic_source: source,
    traffic_medium: medium,
    ...properties
  };

  // 1. Log to Console (Visual Confirmation for Developers/Clients)
  // We use distinct styling so it stands out from other logs
  console.groupCollapsed(`%c📊 Analytics: ${eventName}`, 'color: #0ea5e9; font-weight: bold; background: #f0f9ff; padding: 2px 6px; border-radius: 4px; border: 1px solid #bae6fd;');
  console.log('Tracking Payload:', payload);
  console.groupEnd();

  // 2. Data Layer Push (Integration Point for GA4/GTM)
  // This pushes the data to the window object where Google Tag Manager can see it.
  if (typeof window !== 'undefined') {
    // @ts-ignore
    window.dataLayer = window.dataLayer || [];
    // @ts-ignore
    window.dataLayer.push(payload);
  }
};
