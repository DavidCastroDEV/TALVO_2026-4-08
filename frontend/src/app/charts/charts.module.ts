import { NgModule } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';

@NgModule({
  declarations: [BaseChartDirective],
  imports: [BaseChartDirective],
  exports: [BaseChartDirective]
})
export class ChartsModule {}
