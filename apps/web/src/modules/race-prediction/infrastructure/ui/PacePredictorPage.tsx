import { EmptyState } from "./components/organisms/EmptyState";
import { PageHeader } from "./components/organisms/PageHeader";
import { PredictionForm } from "./components/organisms/PredictionForm/PredictionForm";
import { RacePlanPanel } from "./components/organisms/RacePlanPanel";
import { ResultHero } from "./components/organisms/ResultHero";
import { TrainingPacesPanel } from "./components/organisms/TrainingPacesPanel";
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
            {state.result === null ? (
              <EmptyState />
            ) : (
              <>
                <ResultHero
                  targetDistanceKm={state.result.targetDistanceKm}
                  predictedTimeSeconds={state.result.predictedTimeSeconds}
                  avgPaceSeconds={state.result.avgPaceSeconds}
                  strategy={state.result.strategy}
                />
                <TrainingPacesPanel trainingPaces={state.result.trainingPaces} />
                <RacePlanPanel plan={state.result.plan} strategy={state.result.strategy} />
                <button
                  type="button"
                  onClick={handlers.downloadPdf}
                  className="no-print flex h-12.5 w-full items-center justify-center gap-2.5 rounded-[14px] border-[1.5px] border-orange bg-white font-display text-[14.5px] font-extrabold text-[#d63a0f] hover:bg-[#fff3ee]"
                >
                  <span className="text-base">⤓</span> Télécharger le récap PDF
                </button>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
