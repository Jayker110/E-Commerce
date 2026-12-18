<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\CustomRole;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AdminRbacController extends Controller
{
    /**
     * Get all custom roles and permissions definitions.
     */
    public function index(): JsonResponse
    {
        $roles = CustomRole::orderBy('name', 'asc')->get();
        return response()->json($roles);
    }

    /**
     * Create a new custom role.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:500'],
            'permissions' => ['required', 'array'],
        ]);

        $slug = Str::slug($validated['name'], '_');

        $role = CustomRole::create([
            'name' => $validated['name'],
            'slug' => $slug,
            'description' => $validated['description'] ?? null,
            'permissions' => $validated['permissions'],
        ]);

        AuditLog::log(
            'Staff & Security',
            'Role Created',
            "Created RBAC role '{$role->name}' with customized permission matrix."
        );

        return response()->json([
            'message' => "Role '{$role->name}' created successfully.",
            'role' => $role,
        ], 201);
    }

    /**
     * Update an existing custom role's permissions matrix.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $role = CustomRole::findOrFail($id);

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:500'],
            'permissions' => ['required', 'array'],
        ]);

        if (isset($validated['name'])) {
            $role->name = $validated['name'];
        }
        if (isset($validated['description'])) {
            $role->description = $validated['description'];
        }
        $role->permissions = $validated['permissions'];
        $role->save();

        AuditLog::log(
            'Staff & Security',
            'Role Permissions Updated',
            "Updated permission matrix for role '{$role->name}'."
        );

        return response()->json([
            'message' => "Permissions for '{$role->name}' saved successfully.",
            'role' => $role,
        ]);
    }

    /**
     * Delete a custom role.
     */
    public function destroy(int $id): JsonResponse
    {
        $role = CustomRole::findOrFail($id);
        $name = $role->name;
        $role->delete();

        AuditLog::log(
            'Staff & Security',
            'Role Deleted',
            "Deleted custom role '{$name}'."
        );

        return response()->json([
            'message' => "Role '{$name}' deleted.",
        ]);
    }
}
