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
      addToast('يرجى كتابة اسم التصنيف', 'error');
      return;
    }
    createCategory({ name: newName.trim(), description: newDesc.trim(), visible: true });
    setNewName('');
    setNewDesc('');
    addToast('تمت إضافة التصنيف بنجاح');
  };

  const handleMove = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= categories.length) return;
    const ids = categories.map((c) => c.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    reorderCategories(ids);
    addToast('تم تحديث ترتيب التصنيفات');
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
    addToast('تم حفظ تعديلات التصنيف');
  };

  return (
    <div className="space-y-6">
      {/* Add Category Card */}
      <form
        onSubmit={handleCreate}
        className="rounded-3xl bg-white border border-[#E5DACB] p-5 sm:p-6 shadow-xs space-y-4"
      >
        <h2 className="text-base font-extrabold text-[#2A1F1A]">إضافة تصنيف جديد</h2>
        <div className="grid sm:grid-cols-12 gap-3">
          <div className="sm:col-span-4">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="اسم التصنيف (مثال: عناية بالشعر الكيرلي)"
              className="w-full rounded-xl border border-[#DDD0BC] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B9935A]/40"
            />
          </div>
          <div className="sm:col-span-6">
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="وصف مختصر للتصنيف (اختياري)"
              className="w-full rounded-xl border border-[#DDD0BC] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B9935A]/40"
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" variant="primary" className="w-full py-2.5">
              <Plus className="w-4 h-4 text-[#D4B483]" />
              <span>إضافة</span>
            </Button>
          </div>
        </div>
      </form>

      {/* Categories List */}
      <div className="rounded-3xl bg-white border border-[#E5DACB] shadow-xs overflow-hidden divide-y divide-[#F0E8DC]">
        {categories.map((cat, idx) => {
          const isEditing = editingId === cat.id;
          const count = products.filter((p) => p.categoryId === cat.id).length;

          return (
            <div
              key={cat.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAF7F2]/60 transition-colors"
            >
              <div className="flex items-start gap-3 flex-1">
                <div className="flex flex-col gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, -1)}
                    className="p-1 rounded-lg border border-[#EAE0D2] text-[#5E4D44] hover:bg-[#EAE0D2] disabled:opacity-30"
                    title="تحريك لأعلى"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === categories.length - 1}
                    onClick={() => handleMove(idx, 1)}
                    className="p-1 rounded-lg border border-[#EAE0D2] text-[#5E4D44] hover:bg-[#EAE0D2] disabled:opacity-30"
                    title="تحريك لأسفل"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                {isEditing ? (
                  <div className="flex-1 grid sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="rounded-xl border border-[#B9935A] bg-white px-3 py-2 text-sm font-bold"
                    />
                    <input
                      type="text"
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                      className="rounded-xl border border-[#DDD0BC] bg-white px-3 py-2 text-sm"
                    />
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm sm:text-base font-extrabold text-[#2A1F1A]">
                        {cat.name}
                      </h3>
                      <Badge tone={cat.visible ? 'success' : 'neutral'}>
                        {cat.visible ? 'ظاهر بالمتجر' : 'مخفي'}
                      </Badge>
                      <Badge tone="sand">{count} منتجات</Badge>
                    </div>
                    {cat.description && (
                      <p className="mt-1 text-xs text-[#7C6A5F]">{cat.description}</p>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-1.5 self-end sm:self-center">
                {isEditing ? (
                  <>
                    <Button variant="sage" size="sm" onClick={() => saveEdit(cat.id)}>
                      <Save className="w-3.5 h-3.5" />
                      <span>حفظ</span>
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setEditingId(null)}>
                      <X className="w-3.5 h-3.5" />
                    </Button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        updateCategory(cat.id, { visible: !cat.visible });
                        addToast(cat.visible ? 'تم إخفاء التصنيف' : 'تم إظهار التصنيف');
                      }}
                      className="p-2 rounded-xl text-[#5E4D44] hover:bg-[#EAE0D2] transition-colors"
                      title={cat.visible ? 'إخفاء من المتجر' : 'إظهار بالمتجر'}
                    >
                      {cat.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(cat)}
                      className="p-2 rounded-xl text-[#4A3931] hover:bg-[#EAE0D2] transition-colors"
                      title="تعديل"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`حذف تصنيف "${cat.name}"؟`)) {
                          deleteCategory(cat.id);
                          addToast('تم حذف التصنيف');
                        }
                      }}
                      className="p-2 rounded-xl text-[#A63A3A] hover:bg-[#FCEAEA] transition-colors"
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
