'use client';
import {useEffect} from 'react';
import {scheduleAnalytics,setAnalyticsPage} from '@/lib/analytics';
export function AnalyticsBootstrap(){useEffect(()=>{scheduleAnalytics();},[]);return null;}
export function AnalyticsPage({page,modelId}:{page:'home'|'catalog'|'part';modelId?:string}){useEffect(()=>{setAnalyticsPage(page,modelId);},[page,modelId]);return null;}
