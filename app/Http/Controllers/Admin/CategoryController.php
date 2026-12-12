<?php

namespace App\Http\Controllers\Admin;

use App\Enums\CategoryIcon;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\CategoryRequest;
use App\Http\Resources\Admin\CategoryResource;
use App\Models\Category;
use App\Models\PlanAllocation;
use App\Services\Auditor;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Categories/Index', [
            'categories' => CategoryResource::collection(Category::withCount('projects')->ordered()->paginate(25)),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Categories/Form', ['category' => null, 'icons' => array_column(CategoryIcon::cases(), 'value')]);
    }

    public function store(CategoryRequest $request, Auditor $auditor): RedirectResponse
    {
        $category = Category::create($request->validated());
        $auditor->log('category.created', $category, $request->validated());

        return to_route('admin.categories.index')->with('success', 'admin.saved');
    }

    public function edit(Category $category): Response
    {
        return Inertia::render('Admin/Categories/Form', [
            'category' => CategoryResource::make($category),
            'icons' => array_column(CategoryIcon::cases(), 'value'),
        ]);
    }

    public function update(CategoryRequest $request, Category $category, Auditor $auditor): RedirectResponse
    {
        $category->fill($request->validated());
        $changes = $auditor->diff($category);
        $category->save();
        $auditor->log('category.updated', $category, $changes);

        return to_route('admin.categories.index')->with('success', 'admin.saved');
    }

    /** A category that projects or plans use cannot be deleted; deactivate it instead. */
    public function destroy(Category $category, Auditor $auditor): RedirectResponse
    {
        if ($category->projects()->exists() || PlanAllocation::where('category_id', $category->id)->exists()) {
            return back()->withErrors(['delete' => __('admin.categories.in_use')]);
        }

        $auditor->log('category.deleted', $category, $category->only(['slug', 'name_mk', 'name_en']));
        $category->delete();

        return to_route('admin.categories.index')->with('success', 'admin.deleted');
    }
}
