import {sanitizeAnalyticsEvent} from './analytics-policy.mjs';
/** @returns {Partial<import('posthog-js/dist/module.slim.no-external').PostHogConfig>} */
export function posthogConfig(api_host,maySend){return {
 api_host,defaults:'2026-08-30',person_profiles:'never',persistence:'localStorage',autocapture:false,capture_pageview:false,capture_pageleave:false,disable_session_recording:true,disable_surveys:true,disable_external_dependency_loading:true,advanced_disable_flags:true,capture_performance:false,capture_dead_clicks:false,enable_heatmaps:false,save_referrer:false,save_campaign_params:false,respect_dnt:true,remote_config_refresh_interval_ms:0,
 before_send:event=>{if(!maySend())return null;const properties=sanitizeAnalyticsEvent(event.event,event.properties,true);return properties?{...event,properties}:null;},
};}
