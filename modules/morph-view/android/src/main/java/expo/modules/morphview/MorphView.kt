package expo.modules.morphview

import android.content.Context
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.Path
import androidx.core.graphics.PathParser
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.views.ExpoView

class MorphView(context: Context, appContext: AppContext) : ExpoView(context, appContext) {

  private val paint = Paint(Paint.ANTI_ALIAS_FLAG)
  private val density = context.resources.displayMetrics.density
  private var shape = Path()
  private var shapeData = ""
  private var shapeFill = Path.FillType.WINDING

  init {

    setWillNotDraw(false)

  }

  fun setPathData(data: String) {

    if (data == shapeData) return

    shapeData = data
    shape = parse(data)
    shape.fillType = shapeFill
    invalidate()

  }

  fun setFillColor(color: Int) {

    if (color == paint.color) return

    paint.color = color
    invalidate()

  }

  fun setEvenOdd(isEvenOdd: Boolean) {

    shapeFill = if (isEvenOdd) Path.FillType.EVEN_ODD else Path.FillType.WINDING
    shape.fillType = shapeFill
    invalidate()

  }

  override fun hasOverlappingRendering() = false

  override fun onDraw(canvas: Canvas) {

    super.onDraw(canvas)

    val checkpoint = canvas.save()

    canvas.scale(density, density)
    canvas.drawPath(shape, paint)
    canvas.restoreToCount(checkpoint)

  }

  private fun parse(data: String): Path {

    if (data.isEmpty()) return Path()

    return runCatching { PathParser.createPathFromPathData(data) }.getOrNull() ?: Path()

  }
}