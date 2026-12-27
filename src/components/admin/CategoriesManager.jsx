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

  const handleCreate = async (e) => {
    e.preventDefault();
    if (newName.trim().length < 2) {
      addToast('يرجى كتابة اسم التصنيف', 'error');
      return;
    }
    try {
      await createCategory({ name: newName.trim(), description: newDesc.trim(), visible: true });
      setNewName('');
      setNewDesc('');
      addToast('تمت إضافة التصنيف بنجاح');
    } catch (err) {
      addToast(err?.message || 'تعذر إضافة التصنيف', 'error');
    }
  };

  const handleMove = async (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= categories.length) return;
    const ids = categories.map((c) => c.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    try {
      await reorderCategories(ids);
      addToast('تم تحديث ترتيب التصنيفات');
    } catch (err) {
      addToast(err?.message || 'تعذر إعادة ترتيب التصنيفات', 'error');
    }
  };

  const startEdit = (cat) => {
    setEditingId(cat.id);
    setEditName(cat.name);
    setEditDesc(cat.description || '');
  };

  const saveEdit = async (id) => {
    if (editName.trim().length < 2) return;
    try {
      await updateCategory(id, { name: editName.trim(), description: editDesc.trim() });
      setEditingId(null);
      addToast('تم حفظ تعديلات التصنيف');
    } catch (err) {
      addToast(err?.message || 'تعذر تحديث التصنيف', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleCreate}
        className="rounded-3xl bg-white border border-[#DCEBF2] p-4 sm:p-6 shadow-xs space-y-3.5"
      >
        <h2 className="text-sm sm:text-base font-extrabold text-[#0B1622]">إضافة تصنيف جديد</h2>
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-4">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="اسم التصنيف (مثال: عناية بالشعر الكيرلي)"
              className="w-full rounded-xl border border-[#CBE8F5] bg-[#F6FAFD] px-3.5 py-2.5 text-sm text-[#0B1622] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40"
            />
          </div>
          <div className="sm:col-span-6">
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="وصف مختصر للتصنيف (اختياري)"
              className="w-full rounded-xl border border-[#CBE8F5] bg-[#F6FAFD] px-3.5 py-2.5 text-sm text-[#0B1622] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/40"
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" variant="primary" className="w-full min-h-[44px]">
              <Plus className="w-4 h-4 text-[#38C6F0]" />
              <span>إضافة</span>
            </Button>
          </div>
        </div>
      </form>

      <div className="rounded-3xl bg-white border border-[#DCEBF2] shadow-xs overflow-hidden divide-y divide-[#E6F4FA]">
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
                    className="p-1.5 rounded-lg border border-[#DCEBF2] text-[#334155] hover:bg-[#E6F4FA] disabled:opacity-30"
                    title="تحريك لأعلى"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === categories.length - 1}
                    onClick={() => handleMove(idx, 1)}
                    className="p-1.5 rounded-lg border border-[#DCEBF2] text-[#334155] hover:bg-[#E6F4FA] disabled:opacity-30"
                    title="تحريك لأسفل"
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
                      className="rounded-xl border border-[#00B2E3] bg-white px-3 py-2 text-sm font-bold text-[#0B1622]"
                    />
                    <input
                      type="text"
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                      className="rounded-xl border border-[#CBE8F5] bg-white px-3 py-2 text-sm text-[#0B1622]"
                    />
                  </div>
                ) : (
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm sm:text-base font-extrabold text-[#0B1622]">
                        {cat.name}
                      </h3>
                      <Badge tone={cat.visible ? 'success' : 'neutral'}>
                        {cat.visible ? 'ظاهر' : 'مخفي'}
                      </Badge>
                      <Badge tone="gold">{count} منتجات</Badge>
                    </div>
                    {cat.description && (
                      <p className="mt-1 text-xs text-[#64748B] leading-relaxed">{cat.description}</p>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-1.5 pt-2 sm:pt-0 border-t sm:border-0 border-[#E6F4FA]">
                {isEditing ? (
                  <>
                    <Button variant="sage" size="sm" onClick={() => saveEdit(cat.id)}>
                      <Save className="w-3.5 h-3.5" />
                      <span>حفظ</span>
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setEditingId(null)}>
                      <X className="w-4 h-4" />
                    </Button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await updateCategory(cat.id, { visible: !cat.visible });
                          addToast(cat.visible ? 'تم إخفاء التصنيف' : 'تم إظهار التصنيف');
                        } catch (err) {
                          addToast(err?.message || 'تعذر تحديث حالة التصنيف', 'error');
                        }
                      }}
                      className="p-2.5 rounded-xl bg-[#F6FAFD] border border-[#DCEBF2] text-[#334155] hover:bg-[#E6F4FA]"
                      title={cat.visible ? 'إخفاء من المتجر' : 'إظهار بالمتجر'}
                    >
                      {cat.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(cat)}
                      className="p-2.5 rounded-xl bg-[#F6FAFD] border border-[#DCEBF2] text-[#0B1622] hover:bg-[#E6F4FA]"
                      title="تعديل"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (window.confirm(`حذف تصنيف "${cat.name}"؟`)) {
                          try {
                            await deleteCategory(cat.id);
                            addToast('تم حذف التصنيف');
                          } catch (err) {
                            addToast(err?.message || 'تعذر حذف التصنيف', 'error');
                          }
                        }
                      }}
                      className="p-2.5 rounded-xl bg-[#FEE2E2] text-[#991B1B] hover:bg-[#FECACA]"
                      title="حذف"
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
