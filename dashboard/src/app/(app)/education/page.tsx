'use client';
import { PageHead, Tabs } from '@/components/ui';
import RecordList from '@/components/RecordList';
import NotesPane from '@/components/NotesPane';

export default function Education() {
  return (
    <>
      <PageHead n="06" title="Education" sub="Universidad, cursos, lecturas, idiomas y apuntes." />
      <Tabs tabs={[
        { id: 'uni', label: 'Universidad', node: <RecordList storeKey="edu:uni" titleField="title" groupBy="status" sort={{ key: 'date', dir: 'asc' }} fields={[{ key: 'title', label: 'Examen / entrega' }, { key: 'subject', label: 'Asignatura' }, { key: 'type', label: 'Tipo', type: 'select', options: ['Examen', 'Entrega', 'Práctica', 'Seminario', 'Otro'] }, { key: 'date', label: 'Fecha', type: 'date' }, { key: 'grade', label: 'Nota', type: 'number' }, { key: 'status', label: 'Estado', type: 'select', options: ['Pendiente', 'Preparando', 'Hecho'], def: 'Pendiente' }, { key: 'notes', label: 'Notas', type: 'long' }]} columns={['title', 'subject', 'type', 'date', 'grade', 'status']} filters={['subject', 'type', 'status']} addLabel="Añadir" /> },
        { id: 'courses', label: 'Cursos', node: <RecordList storeKey="edu:courses" titleField="name" groupBy="status" fields={[{ key: 'name', label: 'Curso' }, { key: 'platform', label: 'Plataforma' }, { key: 'url', label: 'Enlace', type: 'url' }, { key: 'progress', label: 'Progreso', type: 'percent' }, { key: 'status', label: 'Estado', type: 'select', options: ['Pendiente', 'En curso', 'Completado'], def: 'Pendiente' }]} columns={['name', 'platform', 'progress', 'status', 'url']} addLabel="Nuevo curso" /> },
        { id: 'books', label: 'Libros', node: <RecordList storeKey="edu:books" titleField="title" groupBy="status" defaultView="board" fields={[{ key: 'title', label: 'Título' }, { key: 'author', label: 'Autor' }, { key: 'status', label: 'Estado', type: 'select', options: ['Por leer', 'Leyendo', 'Leído'], def: 'Por leer' }, { key: 'rating', label: 'Valoración', type: 'rating' }, { key: 'takeaways', label: 'Ideas clave', type: 'long' }]} columns={['title', 'author', 'status', 'rating']} addLabel="Nuevo libro" /> },
        { id: 'lang', label: 'Idiomas', node: <RecordList storeKey="edu:langs" titleField="language" fields={[{ key: 'language', label: 'Idioma' }, { key: 'level', label: 'Nivel actual', type: 'select', options: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'Nativo'] }, { key: 'goal', label: 'Objetivo', type: 'select', options: ['A2', 'B1', 'B2', 'C1', 'C2'] }, { key: 'minutes', label: 'Min/semana', type: 'number' }, { key: 'resource', label: 'Recurso / método' }]} columns={['language', 'level', 'goal', 'minutes', 'resource']} addLabel="Nuevo idioma" /> },
        { id: 'extra', label: 'Formación complementaria', node: <RecordList storeKey="edu:extra" titleField="name" fields={[{ key: 'name', label: 'Actividad' }, { key: 'kind', label: 'Tipo', type: 'select', options: ['Congreso', 'Taller', 'Certificación', 'Voluntariado', 'Investigación', 'Otro'] }, { key: 'date', label: 'Fecha', type: 'date' }, { key: 'hours', label: 'Horas', type: 'number' }, { key: 'status', label: 'Estado', type: 'select', options: ['Planificado', 'En curso', 'Hecho'] }, { key: 'notes', label: 'Notas', type: 'long' }]} columns={['name', 'kind', 'date', 'hours', 'status']} filters={['kind', 'status']} addLabel="Añadir" /> },
        { id: 'notes', label: 'Apuntes', node: <NotesPane storeKey="edu:notes" label="Apunte" tagLabel="Asignatura" /> },
        { id: 'res', label: 'Recursos', node: <RecordList storeKey="edu:res" titleField="name" fields={[{ key: 'name', label: 'Recurso' }, { key: 'subject', label: 'Asignatura / tema' }, { key: 'kind', label: 'Tipo', type: 'select', options: ['Resumen', 'Esquema', 'Vídeo', 'Banco de preguntas', 'Guía', 'Otro'] }, { key: 'url', label: 'Enlace (Drive…)', type: 'url' }]} columns={['name', 'subject', 'kind', 'url']} filters={['subject', 'kind']} addLabel="Nuevo recurso" /> },
      ]} />
    </>
  );
}
