import { redirect } from 'next/navigation';

export default function AdminReviewRedirectPage() {
  redirect('/admin/products?status=pending_review');
}
