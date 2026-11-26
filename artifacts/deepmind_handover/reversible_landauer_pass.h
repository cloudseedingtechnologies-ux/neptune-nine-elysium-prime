#pragma once
#include "tensorflow/compiler/xla/service/hlo_pass_interface.h"
#include "tensorflow/compiler/xla/service/hlo_computation.h"

namespace xla {

class ReversibleLandauerPass : public HloModulePass {
public:
  absl::string_view name() const override { return "reversible-landauer-pass"; }

  StatusOr<bool> Run(HloModule* module) override {
    bool changed = false;
    for (HloComputation* comp : module->computations()) {
      for (HloInstruction* inst : comp->instructions()) {
        if (inst->opcode() == HloOpcode::kAnd || inst->opcode() == HloOpcode::kOr) {
          HloInstruction* toffoli_out = comp->AddInstruction(
              HloInstruction::CreateCustomCall(
                  inst->shape(), 
                  inst->operands(),
                  "SanscriptReversibleToffoliGate"
              )
          );
          TF_RETURN_IF_ERROR(inst->ReplaceAllUsesWith(toffoli_out));
          changed = true;
        }
      }
    }
    return changed;
  }
};

} // namespace xla
