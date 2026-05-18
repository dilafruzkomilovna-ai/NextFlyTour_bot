class Admin::ToursController < Admin::BaseController
  before_action :set_tour, only: [ :show, :edit, :update, :destroy ]

  def index
    @tours = Tour.ordered
  end

  def show
  end

  def new
    @tour = Tour.new
  end

  def create
    @tour = Tour.new(tour_params)
    if @tour.save
      redirect_to admin_tour_path(@tour), notice: "Tur qo'shildi."
    else
      render :new, status: :unprocessable_entity
    end
  end

  def edit
  end

  def update
    if @tour.update(tour_params)
      redirect_to admin_tour_path(@tour), notice: "Tur yangilandi."
    else
      render :edit, status: :unprocessable_entity
    end
  end

  def destroy
    @tour.destroy
    redirect_to admin_tours_path, notice: "Tur o'chirildi."
  end

  private

  def set_tour
    @tour = Tour.find(params[:id])
  end

  def tour_params
    params.require(:tour).permit(
      :title, :slug, :destination, :duration_days, :price_usd,
      :short_description, :description, :published, :position,
      :cover_image, images: []
    )
  end
end
