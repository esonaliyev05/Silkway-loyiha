import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import CategoryRow from '../components/CategoryRow';
import QueryState from '../components/QueryState';
import { useRun } from '../hooks/useRun';
import { card, input, primaryButton } from '../lib/ui';
import { adminService } from '../services/adminService';

const Categories = () => {
  const { run, isSaving } = useRun();
  const [name, setName] = useState('');
  const query = useQuery({ queryKey: ['categories'], queryFn: adminService.getCategories, staleTime: 0 });
  const languages = useQuery({ queryKey: ['languages'], queryFn: adminService.getLanguages }).data;

  const handleAdd = async (e) => {
    e.preventDefault();
    if (await run(() => adminService.createCategory({ name: name.trim() }), 'Toifa qo‘shildi')) setName('');
  };
  const handleDelete = (cat) => {
    if (window.confirm(`"${cat.name}" o‘chirilsinmi?`)) run(() => adminService.deleteCategory(cat.id), 'Toifa o‘chirildi', 'info');
  };

  return (
    <div className={`${card} space-y-5 max-w-3xl`}>
      <form onSubmit={handleAdd} className="flex gap-2">
        <input required minLength={2} value={name} onChange={(e) => setName(e.target.value)} placeholder="Yangi toifa nomi..." className={input} />
        <button type="submit" disabled={isSaving} className={primaryButton}>Qo‘shish</button>
      </form>
      <QueryState query={query}>
        {(categories) => (
          <div className="space-y-2.5">
            {categories.map((cat) => (
              <CategoryRow
                key={cat.id}
                category={cat}
                languages={(languages?.items ?? []).filter((l) => l.isActive)}
                baseLanguage={languages?.baseLanguage ?? 'uz'}
                isSaving={isSaving}
                onUpdate={(data) => run(() => adminService.updateCategory(cat.id, data), 'Toifa yangilandi')}
                onToggle={() => run(() => adminService.updateCategory(cat.id, { active: !cat.active }))}
                onDelete={() => handleDelete(cat)}
              />
            ))}
          </div>
        )}
      </QueryState>
    </div>
  );
};

export default Categories;
