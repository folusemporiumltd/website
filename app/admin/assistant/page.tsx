import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getZohoConnectionStatus } from '@/lib/zoho-crm'
import { getGmailConnectionStatus } from '@/lib/google-gmail'
import { getGoogleCalendarConnectionStatus } from '@/lib/google-calendar'
import { getGoogleDriveConnectionStatus } from '@/lib/google-drive'
import AdminBreadcrumbs from '@/components/admin-breadcrumbs'
import AssistantClient from './assistant-client'
import GmailApprovalPanel from './gmail-approval-panel'
import '../dashboard/dashboard.css'
import './assistant.css'

async function requireAdmin(){
  const supabase=await createClient()
  const {data:authData}=await supabase.auth.getUser()
  if(!authData.user)redirect('/login?next=/admin/assistant&mode=signin')
  const {data:isAdmin,error}=await supabase.rpc('get_my_admin_status')
  if(error||isAdmin!==true)redirect('/account?admin_error=access')
  return {supabase,user:authData.user}
}

export default async function AIVirtualAssistantPage(){
  const {supabase,user}=await requireAdmin()
  const {data:foodThreads}=await supabase.from('ai_agent_threads').select('id').eq('created_by',user.id).like('title','[Food] %')
  const scopedThreadIds=(foodThreads??[]).map((thread:any)=>thread.id)
  const safeThreadIds=scopedThreadIds.length?scopedThreadIds:['00000000-0000-0000-0000-000000000000']
  const [{count:openTasks},{count:pendingApprovals},{data:activity},{data:latestThread},{data:pendingEmailApprovals},zohoStatus,gmailStatus,calendarStatus,driveStatus]=await Promise.all([
    supabase.from('ai_agent_tasks').select('*',{count:'exact',head:true}).in('thread_id',safeThreadIds).in('status',['open','in_progress']),
    supabase.from('ai_agent_approvals').select('*',{count:'exact',head:true}).in('thread_id',safeThreadIds).eq('status','pending'),
    supabase.from('ai_agent_activity').select('id,summary,created_at').in('thread_id',safeThreadIds).order('created_at',{ascending:false}).limit(8),
    supabase.from('ai_agent_threads').select('id,title,updated_at').eq('created_by',user.id).eq('status','open').order('updated_at',{ascending:false}).limit(1).maybeSingle(),
    supabase.from('ai_agent_approvals').select('id,title,payload,status,created_at').in('thread_id',safeThreadIds).eq('status','pending').eq('action_type','gmail_send').order('created_at',{ascending:false}).limit(20),
    getZohoConnectionStatus().catch(()=>({connected:false,status:'error',scope:null,expiresAt:null})),
    getGmailConnectionStatus().catch(()=>({connected:false,status:'error',accounts:[],count:0,canAddMore:true})),
    getGoogleCalendarConnectionStatus().catch(()=>({connected:false,status:'error',accounts:[],count:0,canAddMore:true})),
    getGoogleDriveConnectionStatus().catch(()=>({connected:false,status:'error',accounts:[],count:0,canAddMore:true}))
  ])

  let initialMessages:Array<{role:'user'|'assistant';content:string}>=[]
  if(latestThread?.id){
    const {data:messageRows}=await supabase.from('ai_agent_messages').select('role,content').eq('thread_id',latestThread.id).order('created_at',{ascending:true}).limit(30)
    initialMessages=(messageRows??[]).filter((m:any)=>m.role==='user'||m.role==='assistant').map((m:any)=>({role:m.role as 'user'|'assistant',content:String(m.content||'')}))
  }

  const accountCard=(label:string,account:any,index:number)=><div key={account.id||account.email||index} style={{padding:'12px 14px',border:'1px solid var(--line)',borderRadius:12,background:'#fcfaf8'}}><strong>{label} {index+1}</strong><div style={{marginTop:4}}>{account.email||'Connected account'}</div><small className="muted">{account.connected?(label==='Gmail'&&account.canSend?'Connected · approval-gated sending enabled':'Read-only connected'):account.status==='error'?'Needs attention':'Disconnected'}</small></div>

  return <main className="admin-dashboard-shell">
    <div className="topbar"><div className="container"><span>Folus Emporium Administration</span><span>AI Virtual Assistant</span></div></div>
    <header className="nav"><div className="container nav-inner"><Link className="brand" href="/admin/dashboard"><img src="/folus-emporium-circular-logo.png" alt="Folus Emporium logo"/><span>FOLUS<br/>EMPORIUM<small>AI Virtual Assistant</small></span></Link><nav className="navlinks"><Link href="/admin/dashboard">Dashboard</Link><Link href="/admin/reports">Reports</Link><Link href="/admin/products">Products</Link><Link href="/admin/orders">Orders</Link><Link href="/admin/customers">Customers</Link></nav></div></header>
    <section className="section" style={{paddingTop:42}}><div className="container">
      <AdminBreadcrumbs items={[{label:'Admin',href:'/admin/dashboard'},{label:'AI Virtual Assistant'}]}/>
      <div className="section-head"><div><div className="eyebrow">Business Administration Agent</div><h1>Folus VA</h1><p className="muted">Administrative and operational support for customer service, sales, bookkeeping support, order coordination, inventory and daily business activities.</p></div><Link className="btn btn-outline" href="/admin/dashboard">Back to dashboard</Link></div>

      <div className="admin-dashboard-panel" style={{marginBottom:18}}>
        <div className="eyebrow">Email integration</div><h3>Gmail accounts</h3>
        <p className="muted">Connect up to two Gmail inboxes. Folus VA reads each inbox separately. Sending is available only through the explicit draft-review-approval workflow below.</p>
        <div style={{display:'grid',gap:10,margin:'14px 0'}}>{(gmailStatus.accounts||[]).map((a:any,i:number)=>accountCard('Gmail',a,i))}{gmailStatus.count===0?<p><strong>No Gmail account connected yet.</strong></p>:null}</div>
        {gmailStatus.canAddMore?<a className="btn btn-primary" href="/api/admin/integrations/google/gmail/connect">{gmailStatus.count>0?'Add another Gmail account':'Connect Gmail'}</a>:<span className="ai-va-status">2 of 2 Gmail accounts connected</span>}
      </div>

      <GmailApprovalPanel accounts={(gmailStatus.accounts||[]) as any} initialApprovals={(pendingEmailApprovals||[]) as any} threadId={latestThread?.id??''}/>

      <div className="admin-dashboard-panel" style={{marginBottom:18}}>
        <div className="eyebrow">Calendar integration</div><h3>Google Calendar accounts</h3>
        <p className="muted">Connect up to two Google Calendar accounts. Folus VA can review upcoming meetings, deadlines and scheduled business activities. Calendar access is read-only at this stage.</p>
        <div style={{display:'grid',gap:10,margin:'14px 0'}}>{(calendarStatus.accounts||[]).map((a:any,i:number)=>accountCard('Calendar',a,i))}{calendarStatus.count===0?<p><strong>No Google Calendar account connected yet.</strong></p>:null}</div>
        {calendarStatus.canAddMore?<a className="btn btn-primary" href="/api/admin/integrations/google/calendar/connect">{calendarStatus.count>0?'Add another Calendar account':'Connect Google Calendar'}</a>:<span className="ai-va-status">2 of 2 Calendar accounts connected</span>}
      </div>

      <div className="admin-dashboard-panel" style={{marginBottom:18}}>
        <div className="eyebrow">Document integration</div><h3>Google Drive accounts</h3>
        <p className="muted">Connect up to two Google Drive accounts. Folus VA can review recent files and read text from Google Docs, Google Sheets and text-based files. Drive access is read-only: files cannot be edited, moved or deleted.</p>
        <div style={{display:'grid',gap:10,margin:'14px 0'}}>{(driveStatus.accounts||[]).map((a:any,i:number)=>accountCard('Drive',a,i))}{driveStatus.count===0?<p><strong>No Google Drive account connected yet.</strong></p>:null}</div>
        {driveStatus.canAddMore?<a className="btn btn-primary" href="/api/admin/integrations/google/drive/connect">{driveStatus.count>0?'Add another Drive account':'Connect Google Drive'}</a>:<span className="ai-va-status">2 of 2 Drive accounts connected</span>}
      </div>

      <AssistantClient initialMessages={initialMessages} initialThreadId={latestThread?.id??''} openTasks={openTasks??0} pendingApprovals={pendingApprovals??0} recentActivity={activity??[]} zohoStatus={zohoStatus}/>
      <p className="muted" style={{marginTop:18,fontSize:12}}>Signed in as {user.email}. Agent activity is restricted to authorised Folus Emporium administrators and logged for accountability.</p>
    </div></section>
  </main>
}
