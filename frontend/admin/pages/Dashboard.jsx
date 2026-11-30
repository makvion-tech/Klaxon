import { Link } from 'react-router-dom'
import { useAuth, PageHeader, Badge, Empty, formatDate, can } from '../ui'

const statusTone = { new: 'blue', read: 'grey', replied: 'green', archived: 'grey' }

export default function Dashboard({ stats }) {
  const { user } = useAuth()
  const loaded = stats.products !== undefined
  return (
    <>
      <PageHeader title={`Welcome, ${user.name.split(' ')[0]}`}>
        {can.editProducts(user.role) && <Link className="adm-btn adm-btn-primary" to="/admin/products/new">Add product</Link>}
      </PageHeader>

      <div className="adm-stats">
        <Link className="adm-stat" to="/admin/products"><b>{loaded ? stats.products : '–'}</b><span>Products ({stats.published ?? 0} published)</span></Link>
        <Link className="adm-stat" to="/admin/categories"><b>{loaded ? stats.categories : '–'}</b><span>Categories</span></Link>
        {can.inbox(user.role) && <>
          <Link className="adm-stat" to="/admin/enquiries"><b>{loaded ? stats.newEnquiries : '–'}</b><span>New enquiries</span></Link>
          <Link className="adm-stat" to="/admin/reviews"><b>{loaded ? stats.pendingReviews : '–'}</b><span>Reviews waiting for approval</span></Link>
        </>}
        {can.team(user.role) && <Link className="adm-stat" to="/admin/team"><b>{loaded ? stats.team : '–'}</b><span>Active team members</span></Link>}
      </div>

      {can.inbox(user.role) && (
        <section>
          <h2 style={{ marginBottom: 10 }}>Latest enquiries</h2>
          {stats.recentEnquiries?.length ? (
            <div className="adm-tablewrap">
              <table>
                <thead><tr><th>From</th><th>Type</th><th>Product</th><th>Received</th><th>Status</th></tr></thead>
                <tbody>
                  {stats.recentEnquiries.map(e => (
                    <tr key={e.id}>
                      <td><Link to="/admin/enquiries">{e.name}</Link></td>
                      <td>{e.kind === 'quote' ? 'Quote request' : 'Enquiry'}</td>
                      <td>{e.product || '–'}</td>
                      <td>{formatDate(e.createdAt)}</td>
                      <td><Badge tone={statusTone[e.status]}>{e.status}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <Empty title="No enquiries yet">Messages from your contact form will appear here.</Empty>}
        </section>
      )}
    </>
  )
}
