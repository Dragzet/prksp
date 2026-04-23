from django import forms

from .models import Equipmant, RepairRequest


class RepairRequestForm(forms.ModelForm):
    class Meta:
        model = RepairRequest
        fields = [
            'equipment',
            'title',
            'description',
            'requester_name',
            'requester_phone',
            'priority',
            'status',
            'planned_date',
        ]
        widgets = {
            'planned_date': forms.DateInput(attrs={'type': 'date'}),
            'description': forms.Textarea(attrs={'rows': 4}),
        }


class RequestFilterForm(forms.Form):
    search = forms.CharField(required=False, label='Поиск')
    status = forms.ChoiceField(required=False, label='Статус')
    priority = forms.ChoiceField(required=False, label='Приоритет')
    equipment = forms.ModelChoiceField(
        queryset=Equipmant.objects.none(),
        required=False,
        label='Оборудование',
    )

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields['status'].choices = [('', 'Все')] + list(RepairRequest.Status.choices)
        self.fields['priority'].choices = [('', 'Все')] + list(RepairRequest.Priority.choices)
        self.fields['equipment'].queryset = Equipmant.objects.all()

