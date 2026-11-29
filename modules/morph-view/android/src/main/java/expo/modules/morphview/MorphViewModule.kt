package expo.modules.morphview

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class MorphViewModule : Module() {

  override fun definition() = ModuleDefinition {

    Name("MorphView")

    View(MorphView::class) {

      Prop("path") { view: MorphView, path: String ->

        view.setPathData(path)

      }

      Prop("fillColor") { view: MorphView, color: Int ->

        view.setFillColor(color)

      }

      Prop("evenOdd") { view: MorphView, isEvenOdd: Boolean ->

        view.setEvenOdd(isEvenOdd)

      }

    }

  }
}