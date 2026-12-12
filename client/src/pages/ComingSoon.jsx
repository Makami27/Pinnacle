import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'

export default function ComingSoon({ title, phase }) {
  return (
    <>
      <PageHeader title={title} />
      <Card>
        <p className="text-sm text-muted">This page is planned for {phase} of the build.</p>
      </Card>
    </>
  )
}
