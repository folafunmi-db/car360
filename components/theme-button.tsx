'use client';
import {Monitor,Moon,Sun} from 'lucide-react';
import {useI18n} from '@/components/i18n';
import {themeActionLabel,useTheme} from '@/components/use-theme';

export {useTheme};

const icons={system:Monitor,light:Sun,dark:Moon};

/** Cycles system → light/dark → system. The icon and label name what the next press does. */
export function ThemeButton({theme}:{theme:ReturnType<typeof useTheme>}){
 const {t}=useI18n();
 const Icon=icons[theme.upcoming],label=t(themeActionLabel[theme.upcoming]);
 return <button type="button" className="icon-btn" onClick={theme.cycle} aria-label={label} title={label}><Icon size={18}/></button>;
}
