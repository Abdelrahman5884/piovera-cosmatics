import { useState } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Save,
  X,
} from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { useStore } from '../../context/StoreContext';

export default function CategoriesManager() {
  const {
    categories,
    products,
    createCategory,
    updateCategory,
    reorderCategories,
    deleteCategory,
    addToast,
  } = useStore();

  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');

  const handleCreate = (e) => {
    e.preventDefault();
    if (newName.trim().length < 2) {
      addToast('ÙŠØ±Ø¬Ù‰ ÙƒØªØ§Ø¨Ø© Ø§Ø³Ù… Ø§Ù„ØªØµÙ†ÙŠÙ', 'error');
      return;
    }
    createCategory({ name: newName.trim(), description: newDesc.trim(), visible: true });
    setNewName('');
    setNewDesc('');
    addToast('ØªÙ…Øª Ø¥Ø¶Ø§ÙØ© Ø§Ù„ØªØµÙ†ÙŠÙ Ø¨Ù†Ø¬Ø§Ø­');
  };

  const handleMove = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= categories.length) return;
    const ids = categories.map((c) => c.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    reorderCategories(ids);
    addToast('ØªÙ… ØªØ­Ø¯ÙŠØ« ØªØ±ØªÙŠØ¨ Ø§Ù„ØªØµÙ†ÙŠÙØ§Øª');
  };

  const startEdit = (cat) => {
    setEditingId(cat.id);
    setEditName(cat.name);
    setEditDesc(cat.description || '');
  };

  const saveEdit = (id) => {
    if (editName.trim().length < 2) return;
    updateCategory(id, { name: editName.trim(), description: editDesc.trim() });
    setEditingId(null);
    addToast('ØªÙ… Ø­ÙØ¸ ØªØ¹Ø¯ÙŠÙ„Ø§Øª Ø§Ù„ØªØµÙ†ÙŠÙ');
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleCreate}
        className="rounded-3xl bg-white border border-[#E8E1D5] p-4 sm:p-6 shadow-xs space-y-3.5"
      >
        <h2 className="text-sm sm:text-base font-extrabold text-[#121212]">Ø¥Ø¶Ø§ÙØ© ØªØµÙ†ÙŠÙ Ø¬Ø¯ÙŠØ¯</h2>
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-4">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ø§Ø³Ù… Ø§Ù„ØªØµÙ†ÙŠÙ (Ù…Ø«Ø§Ù„: Ø¹Ù†Ø§ÙŠØ© Ø¨Ø§Ù„Ø´Ø¹Ø± Ø§Ù„ÙƒÙŠØ±Ù„ÙŠ)"
              className="w-full rounded-xl border border-[#D8CEC0] bg-[#F6FAFD] px-3.5 py-2.5 text-sm text-[#121212] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40"
            />
          </div>
          <div className="sm:col-span-6">
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="ÙˆØµÙ Ù…Ø®ØªØµØ± Ù„Ù„ØªØµÙ†ÙŠÙ (Ø§Ø®ØªÙŠØ§Ø±ÙŠ)"
              className="w-full rounded-xl border border-[#D8CEC0] bg-[#F6FAFD] px-3.5 py-2.5 text-sm text-[#121212] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40"
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" variant="primary" className="w-full min-h-[44px]">
              <Plus className="w-4 h-4 text-[#38C6F0]" />
              <span>Ø¥Ø¶Ø§ÙØ©</span>
            </Button>
          </div>
        </div>
      </form>

      <div className="rounded-3xl bg-white border border-[#E8E1D5] shadow-xs overflow-hidden divide-y divide-[#EFE8DE]">
        {categories.map((cat, idx) => {
          const isEditing = editingId === cat.id;
          const count = products.filter((p) => p.categoryId === cat.id).length;

          return (
            <div
              key={cat.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 hover:bg-[#F6FAFD] transition-colors"
            >
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className="flex flex-col gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, -1)}
                    className="p-1.5 rounded-lg border border-[#E8E1D5] text-[#334155] hover:bg-[#EFE8DE] disabled:opacity-30"
                    title="ØªØ­Ø±ÙŠÙƒ Ù„Ø£Ø¹Ù„Ù‰"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === categories.length - 1}
                    onClick={() => handleMove(idx, 1)}
                    className="p-1.5 rounded-lg border border-[#E8E1D5] text-[#334155] hover:bg-[#EFE8DE] disabled:opacity-30"
                    title="ØªØ­Ø±ÙŠÙƒ Ù„Ø£Ø³ÙÙ„"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                {isEditing ? (
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="rounded-xl border border-[#00B2E3] bg-white px-3 py-2 text-sm font-bold text-[#121212]"
                    />
                    <input
                      type="text"
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                      className="rounded-xl border border-[#D8CEC0] bg-white px-3 py-2 text-sm text-[#121212]"
                    />
                  </div>
                ) : (
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm sm:text-base font-extrabold text-[#121212]">
                        {cat.name}
                      </h3>
                      <Badge tone={cat.visible ? 'success' : 'neutral'}>
                        {cat.visible ? 'Ø¸Ø§Ù‡Ø±' : 'Ù…Ø®ÙÙŠ'}
                      </Badge>
                      <Badge tone="gold">{count} Ù…Ù†ØªØ¬Ø§Øª</Badge>
                    </div>
                    {cat.description && (
                      <p className="mt-1 text-xs text-[#64748B] leading-relaxed">{cat.description}</p>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-1.5 pt-2 sm:pt-0 border-t sm:border-0 border-[#EFE8DE]">
                {isEditing ? (
                  <>
                    <Button variant="sage" size="sm" onClick={() => saveEdit(cat.id)}>
                      <Save className="w-3.5 h-3.5" />
                      <span>Ø­ÙØ¸</span>
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setEditingId(null)}>
                      <X className="w-4 h-4" />
                    </Button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        updateCategory(cat.id, { visible: !cat.visible });
                        addToast(cat.visible ? 'ØªÙ… Ø¥Ø®ÙØ§Ø¡ Ø§Ù„ØªØµÙ†ÙŠÙ' : 'ØªÙ… Ø¥Ø¸Ù‡Ø§Ø± Ø§Ù„ØªØµÙ†ÙŠÙ');
                      }}
                      className="p-2.5 rounded-xl bg-[#F6FAFD] border border-[#E8E1D5] text-[#334155] hover:bg-[#EFE8DE]"
                      title={cat.visible ? 'Ø¥Ø®ÙØ§Ø¡ Ù…Ù† Ø§Ù„Ù…ØªØ¬Ø±' : 'Ø¥Ø¸Ù‡Ø§Ø± Ø¨Ø§Ù„Ù…ØªØ¬Ø±'}
                    >
                      {cat.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(cat)}
                      className="p-2.5 rounded-xl bg-[#F6FAFD] border border-[#E8E1D5] text-[#121212] hover:bg-[#EFE8DE]"
                      title="ØªØ¹Ø¯ÙŠÙ„"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Ø­Ø°Ù ØªØµÙ†ÙŠÙ "${cat.name}"ØŸ`)) {
                          deleteCategory(cat.id);
                          addToast('ØªÙ… Ø­Ø°Ù Ø§Ù„ØªØµÙ†ÙŠÙ');
                        }
                      }}
                      className="p-2.5 rounded-xl bg-[#FEE2E2] text-[#991B1B] hover:bg-[#FECACA]"
                      title="Ø­Ø°Ù"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
