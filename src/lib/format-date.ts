export function formatTxDate(dateStr: string) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const today = new Date();
  
  const isToday = 
    date.getDate() === today.getDate() && 
    date.getMonth() === today.getMonth() && 
    date.getFullYear() === today.getFullYear();
    
  if (isToday) {
    return `Hari Ini, ${date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}`;
  }
  
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const isYesterday = 
    date.getDate() === yesterday.getDate() && 
    date.getMonth() === yesterday.getMonth() && 
    date.getFullYear() === yesterday.getFullYear();
    
  if (isYesterday) {
    return `Kemarin, ${date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}`;
  }
  
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) + ` ${date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}`;
}
