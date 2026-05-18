class ToursController < ApplicationController
  def index
    @tours = Tour.published.ordered
  end

  def show
    @tour = Tour.published.find_by!(slug: params[:slug])
  end
end
