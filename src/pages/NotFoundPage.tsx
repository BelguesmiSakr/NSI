import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="card mx-auto max-w-xl space-y-3 p-8 text-center">
      <p className="eyebrow">Erreur 404</p>
      <h1 className="text-2xl font-semibold">Page introuvable</h1>
      <p className="text-muted">Cette adresse ne correspond à aucune page de la plateforme.</p>
      <Link to="/" className="btn-primary">
        Retour au tableau de bord
      </Link>
    </div>
  )
}
