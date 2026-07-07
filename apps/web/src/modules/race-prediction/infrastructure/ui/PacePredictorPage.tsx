import { EmptyState } from "./components/organisms/EmptyState";
import { PageHeader } from "./components/organisms/PageHeader";
import { PredictionForm } from "./components/organisms/PredictionForm/PredictionForm";
import { PredictionResult } from "./components/organisms/PredictionResult";
import { useRacePredictionViewModel } from "./viewModels/useRacePrediction.viewModel";

export const PacePredictorPage = () => {
  const { state, handlers } = useRacePredictionViewModel();

  return (
    <div className="min-h-screen bg-sand px-6.5 pt-7.5 pb-15 text-ink">
      <div className="mx-auto max-w-295">
        <PageHeader />

        <div className="grid grid-cols-1 items-start gap-5.5 lg:grid-cols-[minmax(340px,382px)_minmax(0,1fr)]">
          <PredictionForm
            form={state.form}
            errors={state.errors}
            onChangeRecentDistanceKm={handlers.setRecentDistanceKm}
            onChangeRecentTime={handlers.setRecentTime}
            onChangeTargetDistanceKm={handlers.setTargetDistanceKm}
            onChangeStrategy={handlers.setStrategy}
            onChangeNegativeIntensity={handlers.setNegativeIntensity}
            onCalculate={handlers.calculate}
          />

          <section className="flex min-w-0 flex-col gap-4.5">
            {state.submission === null ? (
              <EmptyState />
            ) : (
              <PredictionResult
                racePrediction={state.submission.result}
                form={state.submission.form}
              />
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
