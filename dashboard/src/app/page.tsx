import { redirect } from 'next/navigation';
// La raíz solo redirige; el contenido real vive en /home (protegido por el middleware).
export default function Root() { redirect('/home'); }
