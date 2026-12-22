package comum

// PlanLimitError is a refusal that comes from the plan, not from a mistake.
type PlanLimitError struct{ Message string }

func (e *PlanLimitError) Error() string { return e.Message }
