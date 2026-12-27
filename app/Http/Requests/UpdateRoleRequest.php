<?php

namespace App\Http\Requests;

use Illuminate\Validation\Rule;
use Spatie\Permission\Models\Role;

class UpdateRoleRequest extends StoreRoleRequest
{
    /** @return array<string, array<int, mixed>> */
    public function rules(): array
    {
        /** @var Role $role */
        $role = $this->route('role');
        $rules = parent::rules();
        $rules['name'] = [
            'required',
            'string',
            'min:2',
            'max:60',
            'regex:/^[A-Za-z0-9][A-Za-z0-9 _-]*$/',
            Rule::unique('roles', 'name')->where('guard_name', 'web')->ignore($role->id),
        ];

        return $rules;
    }
}
