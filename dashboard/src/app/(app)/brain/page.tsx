'use client';
import { PageHead, Tabs } from '@/components/ui';
import RecordList from '@/components/RecordList';
import NotesPane from '@/components/NotesPane';

export default function Brain() {
  return (
    <>
      <PageHead n="11" title="Segundo cerebro" sub="Todo lo que quieres recordar, conectar y reutilizar." />
      <Tabs tabs={[
        { id: 'lib', label: 'Biblioteca', node: <RecordList storeKey="brain:library" titleField="title" fields={[{ key: 'title', label: 'Título' }, { key: 'kind', label: 'Tipo', type: 'select', options: ['Libro', 'Curso', 'Podcast', 'Vídeo', 'Paper', 'Herramienta', 'Otro'] }, { key: 'topic', label: 'Tema' }, { key: 'url', label: 'Enlace', type: 'url' }, { key: 'status', label: 'Estado', type: 'select', options: ['Por ver', 'En curso', 'Hecho'], def: 'Por ver' }, { key: 'notes', label: 'Lo que me llevo', type: 'long' }]} columns={['title', 'kind', 'topic', 'status', 'url']} filters={['kind', 'topic', 'status']} addLabel="Añadir a la biblioteca" /> },
        { id: 'notes', label: 'Notas', node: <NotesPane storeKey="brain:notes" label="Nota" /> },
        { id: 'ideas', label: 'Ideas', node: <RecordList storeKey="brain:ideas" titleField="idea" groupBy="stage" defaultView="board" fields={[{ key: 'idea', label: 'Idea' }, { key: 'area', label: 'Área / proyecto' }, { key: 'stage', label: 'Fase', type: 'select', options: ['Capturada', 'Explorando', 'En marcha', 'Archivada'], def: 'Capturada' }, { key: 'notes', label: 'Desarrollo', type: 'long' }]} columns={['idea', 'area', 'stage']} addLabel="Nueva idea" /> },
        { id: 'refl', label: 'Reflexiones', node: <NotesPane storeKey="brain:reflections" label="Reflexión" tagLabel="Estado de ánimo / tema" /> },
        { id: 'art', label: 'Artículos', node: <RecordList storeKey="brain:articles" titleField="title" groupBy="status" fields={[{ key: 'title', label: 'Título' }, { key: 'source', label: 'Fuente' }, { key: 'url', label: 'Enlace', type: 'url' }, { key: 'status', label: 'Estado', type: 'select', options: ['Por leer', 'Leído', 'Archivado'], def: 'Por leer' }, { key: 'notes', label: 'Ideas clave', type: 'long' }]} columns={['title', 'source', 'status', 'url']} filters={['status']} addLabel="Guardar artículo" /> },
        { id: 'res', label: 'Recursos', node: <RecordList storeKey="brain:resources" titleField="name" fields={[{ key: 'name', label: 'Recurso' }, { key: 'category', label: 'Categoría' }, { key: 'url', label: 'Enlace', type: 'url' }, { key: 'notes', label: 'Para qué sirve', type: 'long' }]} columns={['name', 'category', 'url']} filters={['category']} addLabel="Nuevo recurso" /> },
      ]} />
    </>
  );
}
